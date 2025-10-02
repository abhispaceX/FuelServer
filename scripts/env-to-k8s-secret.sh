#!/bin/bash

# Lighthouse Environment to Kubernetes Secret Converter
# Usage: ./env-to-k8s-secret.sh <env-file> <output-file> [secret-name] [namespace]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Function to show usage
show_usage() {
    echo "Usage: $0 <env-file> <output-file> [secret-name] [namespace]"
    echo ""
    echo "Arguments:"
    echo "  env-file     - Path to the environment file (e.g., .env.production)"
    echo "  output-file  - Output Kubernetes secret YAML file (e.g., production-secret.yaml)"
    echo "  secret-name  - Name of the Kubernetes secret (default: lighthouse-secrets)"
    echo "  namespace    - Kubernetes namespace (default: lighthouse)"
    echo ""
    echo "Examples:"
    echo "  $0 .env.production kube/production-secret.yaml"
    echo "  $0 .env.development kube/dev-secret.yaml lighthouse-dev-secrets development"
    echo ""
    exit 1
}

# Function to check if file exists
check_file_exists() {
    if [[ ! -f "$1" ]]; then
        print_error "File '$1' not found!"
        exit 1
    fi
}

# Function to determine if a variable should be treated as a secret
is_sensitive_var() {
    local var_name="$1"
    local var_value="$2"
    
    # List of patterns that indicate sensitive data
    local sensitive_patterns=(
        "_PASSWORD"
        "_SECRET"
        "_KEY"
        "_TOKEN"
        "_URI"
        "_URL"
        "POSTGRES_DB_URI"
        "REDIS_PASSWORD"
        "AUTH_"
        "SIGNATURE"
        "APPLICATION_ID"
        "APPLICATION_KEY"
        "APPLICATION_SECRET"
        "APPLICATION_CODE"
        "GENESIS_SECRET"
        "HALO_APM_"
        "HALO_ELASTICSEARCH_"
        "ELASTICSEARCH_PASSWORD"
        "AWS_ACCESS_KEY_ID"
        "AWS_SECRET_ACCESS_KEY"
        "AWS_IOT_AUTH_URL"
        "CACERT"
        "GMAIL_AUTH_"
        "RESEND_AUTH_TOKEN"
        "GOOGLE_OAUTH_"
        "GITHUB_OAUTH_"
        "DOTENV_PUBLIC_KEY"
        "ORGANIZATION_NAME"
        "FUELSERVERURL"
        "LIGHTHOUSE_URL"
        "MCP_API_KEY"
    )
    
    # Check if variable name matches any sensitive pattern
    for pattern in "${sensitive_patterns[@]}"; do
        if [[ "$var_name" == *"$pattern"* ]]; then
            return 0  # Is sensitive
        fi
    done
    
    # Check if value looks like a sensitive value (long strings, special chars, etc.)
    if [[ ${#var_value} -gt 50 ]] && [[ "$var_value" == *"="* ]] || [[ "$var_value" == *"+"* ]] || [[ "$var_value" == *"/"* ]]; then
        return 0  # Likely base64 or encoded string
    fi
    
    return 1  # Not sensitive
}

# Function to encode value to base64
encode_base64() {
    echo -n "$1" | base64 | tr -d '\n'
}

# Function to create ConfigMap YAML
create_configmap() {
    local output_dir="$(dirname "$2")"
    local configmap_file="${output_dir}/$(basename "$2" .yaml)-configmap.yaml"
    local namespace="$3"
    local secret_name="$4"
    
    cat > "$configmap_file" << EOF
apiVersion: v1
kind: ConfigMap
metadata:
  name: ${secret_name%-secrets}-config
  namespace: $namespace
data:
EOF

    local has_config_vars=false
    
    while IFS='=' read -r key value || [[ -n "$key" ]]; do
        # Skip empty lines and comments
        [[ -z "$key" || "$key" =~ ^[[:space:]]*# ]] && continue
        
        # Remove leading/trailing whitespace
        key=$(echo "$key" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')
        value=$(echo "$value" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')
        
        # Remove quotes from value if present
        value=$(echo "$value" | sed 's/^"//;s/"$//' | sed "s/^'//;s/'$//")
        
        # Skip if sensitive variable
        if ! is_sensitive_var "$key" "$value"; then
            echo "  $key: \"$value\"" >> "$configmap_file"
            has_config_vars=true
        fi
    done < "$1"
    
    if [[ "$has_config_vars" == true ]]; then
        print_success "ConfigMap created: $configmap_file"
    else
        rm -f "$configmap_file"
        print_warning "No non-sensitive variables found for ConfigMap"
    fi
}

# Main function
main() {
    # Check arguments
    if [[ $# -lt 2 ]]; then
        print_error "Insufficient arguments!"
        show_usage
    fi
    
    local env_file="$1"
    local output_file="$2"
    local secret_name="${3:-lighthouse-secrets}"
    local namespace="${4:-lighthouse}"
    
    print_info "Converting environment file to Kubernetes Secret..."
    print_info "Input file: $env_file"
    print_info "Output file: $output_file"
    print_info "Secret name: $secret_name"
    print_info "Namespace: $namespace"
    
    # Validate input file
    check_file_exists "$env_file"
    
    # Create output directory if it doesn't exist
    local output_dir="$(dirname "$output_file")"
    mkdir -p "$output_dir"
    
    # Start creating the secret YAML
    cat > "$output_file" << EOF
apiVersion: v1
kind: Secret
metadata:
  name: $secret_name
  namespace: $namespace
type: Opaque
data:
EOF
    
    local secret_count=0
    local config_count=0
    
    # Process environment file
    while IFS='=' read -r key value || [[ -n "$key" ]]; do
        # Skip empty lines and comments
        [[ -z "$key" || "$key" =~ ^[[:space:]]*# ]] && continue
        
        # Remove leading/trailing whitespace
        key=$(echo "$key" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')
        value=$(echo "$value" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')
        
        # Remove quotes from value if present
        value=$(echo "$value" | sed 's/^"//;s/"$//' | sed "s/^'//;s/'$//")
        
        # Skip empty values
        [[ -z "$value" ]] && continue
        
        # Check if this should be a secret
        if is_sensitive_var "$key" "$value"; then
            # Encode to base64 and add to secret
            local encoded_value=$(encode_base64 "$value")
            echo "  $key: $encoded_value" >> "$output_file"
            ((secret_count++))
            print_info "Added secret: $key"
        else
            ((config_count++))
        fi
        
    done < "$env_file"
    
    print_success "Secret YAML created: $output_file"
    print_success "Secrets added: $secret_count"
    print_info "Non-sensitive variables: $config_count"
    
    # Create ConfigMap for non-sensitive variables
    if [[ $config_count -gt 0 ]]; then
        print_info "Creating ConfigMap for non-sensitive variables..."
        create_configmap "$env_file" "$output_file" "$namespace" "$secret_name"
    fi
    
    echo ""
    print_success "Conversion completed successfully!"
    print_warning "Remember to:"
    echo "  1. Review the generated files before applying"
    echo "  2. Ensure sensitive data is properly categorized"
    echo "  3. Never commit actual secret values to version control"
    echo "  4. Apply to your cluster with: kubectl apply -f $output_file"
}

# Run main function with all arguments
main "$@"