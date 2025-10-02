#!/bin/bash

# Fuelserver Server - EKS Deployment Helper Script
# This script automates common deployment tasks for single-instance deployment
# Uses Vertical Pod Autoscaler (VPA) for resource optimization
# Make sure to review and customize variables before running

set -e  # Exit on error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration - UPDATE THESE VALUES
AWS_REGION="ap-south-1"
AWS_ACCOUNT_ID="825765424633"
EKS_CLUSTER_NAME="aleph-1"
ECR_REPO_NAME="fuelserver-server"
NAMESPACE="alpha"
IMAGE_VERSION="latest"

# Derived variables
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
ECR_IMAGE="${ECR_REGISTRY}/${ECR_REPO_NAME}"

# Helper functions
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

check_prerequisites() {
    print_header "Checking Prerequisites"
    
    local all_ok=true
    
    # Check AWS CLI
    if command -v aws &> /dev/null; then
        print_success "AWS CLI is installed: $(aws --version)"
    else
        print_error "AWS CLI is not installed"
        all_ok=false
    fi
    
    # Check kubectl
    if command -v kubectl &> /dev/null; then
        print_success "kubectl is installed: $(kubectl version --client --short 2>/dev/null || kubectl version --client)"
    else
        print_error "kubectl is not installed"
        all_ok=false
    fi
    
    # Check Docker
    if command -v docker &> /dev/null; then
        print_success "Docker is installed: $(docker --version)"
    else
        print_error "Docker is not installed"
        all_ok=false
    fi
    
    # Check configuration
    if [ -z "$AWS_ACCOUNT_ID" ]; then
        print_error "AWS_ACCOUNT_ID is not set in the script"
        all_ok=false
    else
        print_success "AWS Account ID: $AWS_ACCOUNT_ID"
    fi
    
    if [ "$all_ok" = false ]; then
        print_error "Please install missing prerequisites and configure the script"
        exit 1
    fi
}

configure_kubectl() {
    print_header "Configuring kubectl for EKS"
    
    aws eks update-kubeconfig \
        --region "$AWS_REGION" \
        --name "$EKS_CLUSTER_NAME"
    
    print_success "kubectl configured for cluster: $EKS_CLUSTER_NAME"
    
    # Test connection
    if kubectl get nodes &> /dev/null; then
        print_success "Successfully connected to cluster"
        kubectl get nodes
    else
        print_error "Failed to connect to cluster"
        exit 1
    fi
}

create_namespace() {
    print_header "Creating Namespace"
    
    if kubectl get namespace "$NAMESPACE" &> /dev/null; then
        print_warning "Namespace '$NAMESPACE' already exists"
    else
        kubectl create namespace "$NAMESPACE"
        print_success "Namespace '$NAMESPACE' created"
    fi
}

ecr_login() {
    print_header "Authenticating with ECR"
    
    aws ecr get-login-password --region "$AWS_REGION" | \
        docker login --username AWS --password-stdin "$ECR_REGISTRY"
    
    print_success "Successfully authenticated with ECR"
}

build_image() {
    print_header "Building Docker Image"
    
    cd ../dist
    
    # Check if .env.production exists
    if [ ! -f ".env.production" ]; then
        print_warning ".env.production not found. Make sure to create it with your secrets."
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "Aborting build"
            exit 1
        fi
    fi
    
    docker build -t "$ECR_REPO_NAME:$IMAGE_VERSION" -f DOCKERFILE-FUS .
    
    print_success "Docker image built successfully"
    
    cd ..
}

push_image() {
    print_header "Pushing Image to ECR"
    
    # Tag with latest
    docker tag "$ECR_REPO_NAME:$IMAGE_VERSION" "$ECR_IMAGE:latest"
    
    # Tag with version if not latest
    if [ "$IMAGE_VERSION" != "latest" ]; then
        docker tag "$ECR_REPO_NAME:$IMAGE_VERSION" "$ECR_IMAGE:$IMAGE_VERSION"
        docker push "$ECR_IMAGE:$IMAGE_VERSION"
        print_success "Pushed $ECR_IMAGE:$IMAGE_VERSION"
    fi
    
    # Push latest
    docker push "$ECR_IMAGE:latest"
    print_success "Pushed $ECR_IMAGE:latest"
}

update_deployment_image() {
    print_header "Updating Deployment Image Reference"
    
    # Create temporary file with updated image
    sed "s|image: your-ecr-registry/fuelserver-server:latest|image: $ECR_IMAGE:latest|g" \
        kube/deployment.yaml > kube/deployment.yaml.tmp
    
    mv kube/deployment.yaml.tmp kube/deployment.yaml
    
    print_success "Updated deployment.yaml with ECR image: $ECR_IMAGE:latest"
}

create_ecr_secret() {
    print_header "Creating ECR Pull Secret"
    
    # Delete existing secret if it exists
    kubectl delete secret ecr-registry-secret -n "$NAMESPACE" 2>/dev/null || true
    
    # Create new secret
    kubectl create secret docker-registry ecr-registry-secret \
        --docker-server="$ECR_REGISTRY" \
        --docker-username=AWS \
        --docker-password="$(aws ecr get-login-password --region $AWS_REGION)" \
        --namespace="$NAMESPACE"
    
    print_success "ECR pull secret created"
}

apply_configmap() {
    print_header "Applying ConfigMap"
    
    kubectl apply -f kube/configmap.yaml
    print_success "ConfigMap applied"
}

apply_secrets() {
    print_header "Applying Secrets"
    
    print_warning "Make sure you've updated kube/secret.yaml with your actual secrets!"
    read -p "Have you updated the secrets? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Please update kube/secret.yaml before continuing"
        exit 1
    fi
    
    kubectl apply -f kube/secret.yaml
    print_success "Secrets applied"
}

apply_deployment() {
    print_header "Deploying Application"
    
    kubectl apply -f kube/deployment.yaml
    print_success "Deployment applied"
    
    print_info "Waiting for deployment to be ready..."
    kubectl rollout status deployment/fuelserver-server -n "$NAMESPACE" --timeout=5m
}

apply_service() {
    print_header "Creating Services"
    
    kubectl apply -f kube/service.yaml
    print_success "Services created"
}

apply_ingress() {
    print_header "Creating Ingress"
    
    print_warning "Make sure you've updated kube/ingress.yaml with:"
    echo "  - ACM certificate ARN"
    echo "  - Your domain name"
    echo ""
    print_warning "IMPORTANT: ACM certificate must be in 'ISSUED' status!"
    echo "  - Check with: aws acm describe-certificate --certificate-arn YOUR_ARN --region $AWS_REGION"
    echo "  - If PENDING_VALIDATION, wait for DNS validation to complete (5-30 minutes)"
    read -p "Is your ACM certificate in ISSUED status? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_warning "Certificate not ready. You can apply ingress anyway, but it will fail until validated."
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "Skipping ingress creation. Apply manually when certificate is ready."
            return
        fi
    fi
    
    kubectl apply -f kube/ingress.yaml
    print_success "Ingress applied"
    
    print_info "Waiting for ALB to be created (this may take 2-5 minutes)..."
    sleep 30
}

apply_vpa() {
    print_header "Creating Vertical Pod Autoscaler"
    
    # Check if VPA CRDs are installed
    if ! kubectl get crd verticalpodautoscalers.autoscaling.k8s.io &> /dev/null; then
        print_warning "VPA CRDs not found in cluster!"
        print_info "Install VPA with:"
        echo "  kubectl apply -f https://github.com/kubernetes/autoscaler/releases/latest/download/vertical-pod-autoscaler.yaml"
        read -p "Skip VPA installation? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
        print_warning "Skipping VPA creation"
        return
    fi
    
    kubectl apply -f kube/vpa.yaml
    print_success "VPA created"
}

show_status() {
    print_header "Deployment Status"
    
    echo -e "\n${YELLOW}Pods:${NC}"
    kubectl get pods -n "$NAMESPACE" -l app=fuelserver-server
    
    echo -e "\n${YELLOW}Services:${NC}"
    kubectl get services -n "$NAMESPACE"
    
    echo -e "\n${YELLOW}Ingress:${NC}"
    kubectl get ingress -n "$NAMESPACE"
    
    echo -e "\n${YELLOW}VPA (Vertical Pod Autoscaler):${NC}"
    kubectl get vpa -n "$NAMESPACE" 2>/dev/null || print_warning "VPA not installed or not found"
    
    # Get ALB DNS name
    ALB_DNS=$(kubectl get ingress -n "$NAMESPACE" -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}' 2>/dev/null)
    if [ -n "$ALB_DNS" ]; then
        echo -e "\n${GREEN}ALB DNS Name:${NC}"
        echo "$ALB_DNS"
        echo ""
        print_info "Next Steps:"
        echo "  1. Create DNS A record pointing to the ALB:"
        echo "     - Name: fus.iotiqinnovations.com (or your domain)"
        echo "     - Type: A (Alias) or CNAME"
        echo "     - Value: $ALB_DNS"
        echo "  2. Wait for DNS propagation (5-10 minutes)"
        echo "  3. Test: curl https://your-domain.com/healthz"
    fi
}

view_logs() {
    print_header "Application Logs"
    
    kubectl logs -f -l app=fuelserver-server -n "$NAMESPACE" --all-containers=true --max-log-requests=10
}

rollout_restart() {
    print_header "Restarting Deployment"
    
    kubectl rollout restart deployment/fuelserver-server -n "$NAMESPACE"
    print_success "Deployment restart initiated"
    
    kubectl rollout status deployment/fuelserver-server -n "$NAMESPACE"
}

cleanup() {
    print_header "Cleaning Up Resources"
    
    print_warning "This will delete all Fuelserver resources in namespace '$NAMESPACE'"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cleanup cancelled"
        exit 0
    fi
    
    kubectl delete -f kube/vpa.yaml || true
    kubectl delete -f kube/ingress.yaml || true
    kubectl delete -f kube/service.yaml || true
    kubectl delete -f kube/deployment.yaml || true
    kubectl delete -f kube/configmap.yaml || true
    kubectl delete -f kube/secret.yaml || true
    kubectl delete secret ecr-registry-secret -n "$NAMESPACE" || true
    
    print_success "Resources deleted"
}

create_dns_record() {
    print_header "Creating DNS Record for ALB"
    
    # Get ALB DNS name
    ALB_DNS=$(kubectl get ingress -n "$NAMESPACE" -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}' 2>/dev/null)
    
    if [ -z "$ALB_DNS" ]; then
        print_error "ALB not found. Make sure ingress is deployed first."
        return 1
    fi
    
    print_info "ALB DNS: $ALB_DNS"
    
    read -p "Enter your domain name (e.g., fus.iotiqinnovations.com): " DOMAIN_NAME
    read -p "Enter your Route 53 Hosted Zone ID: " HOSTED_ZONE_ID
    
    # Create change batch file
    cat > /tmp/dns-change.json <<EOF
{
  "Changes": [
    {
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "${DOMAIN_NAME}",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [
          {
            "Value": "${ALB_DNS}"
          }
        ]
      }
    }
  ]
}
EOF
    
    # Apply DNS change
    aws route53 change-resource-record-sets \
        --hosted-zone-id "$HOSTED_ZONE_ID" \
        --change-batch file:///tmp/dns-change.json
    
    rm -f /tmp/dns-change.json
    
    print_success "DNS record created!"
    print_info "DNS propagation may take 5-10 minutes"
    print_info "Test with: nslookup $DOMAIN_NAME"
}

check_certificate() {
    print_header "Checking ACM Certificate Status"
    
    read -p "Enter your ACM certificate ARN: " CERT_ARN
    
    STATUS=$(aws acm describe-certificate \
        --certificate-arn "$CERT_ARN" \
        --region "$AWS_REGION" \
        --query "Certificate.Status" \
        --output text)
    
    echo "Certificate Status: $STATUS"
    
    if [ "$STATUS" = "ISSUED" ]; then
        print_success "Certificate is ready to use!"
    elif [ "$STATUS" = "PENDING_VALIDATION" ]; then
        print_warning "Certificate is pending validation"
        
        # Show validation records
        aws acm describe-certificate \
            --certificate-arn "$CERT_ARN" \
            --region "$AWS_REGION" \
            --query "Certificate.DomainValidationOptions[0].ResourceRecord" \
            --output table
        
        print_info "Add the CNAME record shown above to your DNS"
    else
        print_error "Certificate status: $STATUS"
    fi
}

# Main menu
show_menu() {
    echo -e "\n${GREEN}Fuelserver Server - EKS Deployment Helper${NC}"
    echo -e "${YELLOW}==========================================${NC}"
    echo -e "${BLUE}Single Instance + Vertical Pod Autoscaler${NC}\n"
    echo "1)  Full Deployment (Build + Push + Deploy)"
    echo "2)  Build and Push Docker Image Only"
    echo "3)  Deploy/Update Kubernetes Resources Only"
    echo "4)  Configure kubectl for EKS"
    echo "5)  Create/Update ConfigMap and Secrets"
    echo "6)  Restart Deployment (Rolling Restart)"
    echo "7)  View Deployment Status"
    echo "8)  View Application Logs"
    echo "9)  Create DNS Record for ALB"
    echo "10) Check ACM Certificate Status"
    echo "11) Cleanup/Delete All Resources"
    echo "12) Check Prerequisites"
    echo "0)  Exit"
    echo
}

# Command handlers
full_deployment() {
    check_prerequisites
    configure_kubectl
    create_namespace
    ecr_login
    build_image
    push_image
    update_deployment_image
    create_ecr_secret
    apply_configmap
    apply_secrets
    apply_deployment
    apply_service
    apply_ingress
    apply_vpa
    show_status
    
    print_success "\n🎉 Full deployment completed successfully!"
    print_info "Next steps:"
    echo "  1. Configure your DNS to point to the Load Balancer"
    echo "  2. Wait for SSL certificate validation"
    echo "  3. Test your application at https://your-domain.com/healthz"
}

build_and_push() {
    check_prerequisites
    ecr_login
    build_image
    push_image
    
    print_success "\n✓ Build and push completed!"
}

deploy_only() {
    check_prerequisites
    configure_kubectl
    create_namespace
    update_deployment_image
    create_ecr_secret
    apply_configmap
    apply_secrets
    apply_deployment
    apply_service
    apply_ingress
    apply_vpa
    show_status
    
    print_success "\n✓ Deployment completed!"
    print_info "Note: Single instance deployment with Vertical Pod Autoscaler"
}

config_only() {
    check_prerequisites
    configure_kubectl
    create_namespace
    apply_configmap
    apply_secrets
    
    print_success "\n✓ Configuration updated!"
}

# Main script
main() {
    # Check if running with arguments
    if [ $# -gt 0 ]; then
        case "$1" in
            --full)
                full_deployment
                ;;
            --build)
                build_and_push
                ;;
            --deploy)
                deploy_only
                ;;
            --status)
                show_status
                ;;
            --logs)
                view_logs
                ;;
            --restart)
                rollout_restart
                ;;
            --cleanup)
                cleanup
                ;;
            *)
                echo "Unknown option: $1"
                echo "Usage: $0 [--full|--build|--deploy|--status|--logs|--restart|--cleanup]"
                exit 1
                ;;
        esac
        exit 0
    fi
    
    # Interactive mode
    while true; do
        show_menu
        read -p "Enter your choice [0-10]: " choice
        
        case $choice in
            1) full_deployment ;;
            2) build_and_push ;;
            3) deploy_only ;;
            4) configure_kubectl ;;
            5) config_only ;;
            6) rollout_restart ;;
            7) show_status ;;
            8) view_logs ;;
            9) create_dns_record ;;
            10) check_certificate ;;
            11) cleanup ;;
            12) check_prerequisites ;;
            0) 
                print_info "Goodbye!"
                exit 0
                ;;
            *)
                print_error "Invalid option. Please try again."
                ;;
        esac
        
        echo
        read -p "Press Enter to continue..."
    done
}

# Run main script
main "$@"
