# fuelserver Server - EKS Deployment Guide

This guide provides step-by-step instructions for deploying the fuelserver server to Amazon Elastic Kubernetes Service (EKS).

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [AWS Infrastructure Setup](#aws-infrastructure-setup)
3. [Build and Push Docker Image](#build-and-push-docker-image)
4. [Configure Kubernetes Manifests](#configure-kubernetes-manifests)
5. [Deploy to EKS](#deploy-to-eks)
6. [Verify Deployment](#verify-deployment)
7. [Post-Deployment Configuration](#post-deployment-configuration)
8. [Monitoring and Troubleshooting](#monitoring-and-troubleshooting)

---

## Prerequisites

Before starting, ensure you have the following tools installed:

- **AWS CLI** (v2.x or higher)

    ```bash
    aws --version
    ```

- **kubectl** (compatible with your EKS version)

    ```bash
    kubectl version --client
    ```

- **eksctl** (optional but recommended)

    ```bash
    eksctl version
    ```

- **Docker** (for building images)

    ```bash
    docker --version
    ```

- **AWS Account** with appropriate permissions:
    - EKS cluster management
    - ECR repository access
    - IAM role creation
    - Load Balancer management

---

## AWS Infrastructure Setup

### Step 1: Create an EKS Cluster (if not exists)

If you don't have an existing EKS cluster:

```bash
# Using eksctl (recommended)
eksctl create cluster \
  --name fuelserver-cluster \
  --region ap-south-1 \
  --version 1.28 \
  --nodegroup-name fuelserver-nodes \
  --node-type t3.medium \
  --nodes 3 \
  --nodes-min 2 \
  --nodes-max 5 \
  --managed
```

**OR** using AWS Console:

- Navigate to EKS in AWS Console
- Click "Create cluster"
- Follow the wizard to configure cluster settings

### Step 2: Configure kubectl for EKS

```bash
# Update kubeconfig to connect to your EKS cluster
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name fuelserver-cluster
```

Verify connection:

```bash
kubectl get nodes
```

### Step 3: Create ECR Repository

```bash
# Create ECR repository for fuelserver
aws ecr create-repository \
  --repository-name fuelserver-server \
  --region ap-south-1

# Note the repository URI from the output (you'll need this later)
# Example: 825765424633.dkr.ecr.ap-south-1.amazonaws.com/fuelserver-server
```

### Step 4: Create Kubernetes Namespace

```bash
kubectl create namespace alpha
```

### Step 5: Install AWS Load Balancer Controller

The AWS Load Balancer Controller is required for the Ingress to work:

```bash
# Download IAM policy
curl -o iam_policy.json https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.7.0/docs/install/iam_policy.json

# Create IAM policy
aws iam create-policy \
    --policy-name AWSLoadBalancerControllerIAMPolicy \
    --policy-document file://iam_policy.json

# Create IAM service account
eksctl create iamserviceaccount \
  --cluster=fuelserver-cluster \
  --namespace=kube-system \
  --name=aws-load-balancer-controller \
  --role-name AmazonEKSLoadBalancerControllerRole \
  --attach-policy-arn=arn:aws:iam::ACCOUNT_ID:policy/AWSLoadBalancerControllerIAMPolicy \
  --approve

# Install the controller using Helm
helm repo add eks https://aws.github.io/eks-charts
helm repo update
helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=fuelserver-cluster \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller
```

### Step 6: Setup SSL Certificate in ACM

```bash
# Request SSL certificate for your domain
aws acm request-certificate \
  --domain-name lht.iotiqinnovations.com \
  --subject-alternative-names *.iotiqinnovations.com \
  --validation-method DNS \
  --region ap-south-1

# Note the Certificate ARN - you'll need this for the Ingress configuration
```

Follow the DNS validation process in AWS Console.

---

## Build and Push Docker Image

### Step 1: Navigate to the dist Directory

```bash
cd /Users/mrpurple/Development/Wavefuel/ProjectAleph/fuelserver/lht-server/dist
```

### Step 2: Create Production Environment File

Create a `.env.production` file in the `dist` directory with your sensitive environment variables:

```bash
# Create .env.production with your secrets
cat > .env.production << 'EOF'
# Database
DATABASE_URL=your_database_url
DATABASE_POOL_SIZE=10

# AWS Secrets
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# Redis Password
REDIS_PASSWORD=your_redis_password

# Elasticsearch
ELASTICSEARCH_PASSWORD=your_elasticsearch_password
ELASTICSEARCH_CLOUD_ID=your_cloud_id

# Session Secret
SESSION_SECRET=your_session_secret

# OAuth/Auth Secrets
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Add any other sensitive environment variables from your configuration
EOF
```

### Step 3: Authenticate with ECR

```bash
# Get ECR login token and authenticate Docker
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 825765424633.dkr.ecr.ap-south-1.amazonaws.com
```

Replace `825765424633` with your AWS account ID.

### Step 4: Build Docker Image

```bash
# Build the Docker image
docker build -t fuelserver-server:latest -f DOCKERFILE-LHT .
```

### Step 5: Tag and Push Image to ECR

```bash
# Tag the image with your ECR repository URI
docker tag fuelserver-server:latest \
  825765424633.dkr.ecr.ap-south-1.amazonaws.com/fuelserver-server:latest

# Tag with version (recommended for rollback capability)
docker tag fuelserver-server:latest \
  825765424633.dkr.ecr.ap-south-1.amazonaws.com/fuelserver-server:v1.0.0

aws ecr create-repository --repository-name fuelserver-server --region ap-south-1 --image-scanning-configuration scanOnPush=true

# Push both tags to ECR
docker push 825765424633.dkr.ecr.ap-south-1.amazonaws.com/fuelserver-server:latest
docker push 825765424633.dkr.ecr.ap-south-1.amazonaws.com/fuelserver-server:v1.0.0
```

---

## Configure Kubernetes Manifests

### Step 1: Update Deployment Image URI

Edit `kube/deployment.yaml`:

```yaml
# Line 22 - Update with your ECR repository URI
image: 825765424633.dkr.ecr.ap-south-1.amazonaws.com/fuelserver-server:latest
```

### Step 2: Configure Secrets

Edit `kube/secret.yaml` and update with your base64-encoded secrets:

```bash
# Encode secrets in base64
echo -n "your_database_url" | base64
echo -n "your_redis_password" | base64
echo -n "your_aws_access_key" | base64
# ... etc for all secrets
```

Then update the values in `kube/secret.yaml`.

**Important:** Never commit actual secrets to version control. Consider using AWS Secrets Manager or External Secrets Operator instead.

### Step 3: Update Ingress Configuration

Edit `kube/ingress.yaml`:

1. Add your ACM certificate ARN (line 20):

```yaml
alb.ingress.kubernetes.io/certificate-arn: arn:aws:acm:ap-south-1:ACCOUNT_ID:certificate/CERT_ID
```

2. Update the domain name (line 28):

```yaml
host: lht.iotiqinnovations.com # Your actual domain
```

### Step 4: Review ConfigMap

Review `kube/configmap.yaml` and update any environment-specific values:

- URLs and endpoints
- Feature flags
- Non-sensitive configuration

### Step 5: Create ECR Pull Secret (if needed)

If your cluster doesn't have automatic ECR access:

```bash
kubectl create secret docker-registry ecr-registry-secret \
  --docker-server=825765424633.dkr.ecr.ap-south-1.amazonaws.com \
  --docker-username=AWS \
  --docker-password=$(aws ecr get-login-password --region ap-south-1) \
  --namespace=alpha
```

---

## Deploy to EKS

### Step 1: Apply ConfigMap and Secrets

```bash
cd /Users/mrpurple/Development/Wavefuel/ProjectAleph/fuelserver/lht-server

# Apply ConfigMap
kubectl apply -f kube/configmap.yaml

# Apply Secrets
kubectl apply -f kube/secret.yaml
```

Verify:

```bash
kubectl get configmap -n alpha
kubectl get secrets -n alpha
```

### Step 2: Deploy the Application

```bash
# Apply the deployment
kubectl apply -f kube/deployment.yaml
```

Check deployment status:

```bash
kubectl get deployments -n alpha
kubectl get pods -n alpha
```

### Step 3: Create Services

```bash
# Apply services (LoadBalancer and ClusterIP)
kubectl apply -f kube/service.yaml
```

Get service details:

```bash
kubectl get services -n alpha
```

**Note:** The LoadBalancer service will provision an AWS Network Load Balancer. This may take 2-5 minutes.

### Step 4: Configure Ingress

```bash
# Apply Ingress
kubectl apply -f kube/ingress.yaml
```

Get Ingress details:

```bash
kubectl get ingress -n alpha
kubectl describe ingress fuelserver-ingress -n alpha
```

**Note:** The ALB provisioning may take 3-5 minutes. The ADDRESS field will show the ALB DNS name when ready.

### Step 5: Setup Horizontal Pod Autoscaler

```bash
# First, install Metrics Server if not already installed
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Apply HPA
kubectl apply -f kube/hpa.yaml
```

Verify HPA:

```bash
kubectl get hpa -n alpha
```

---

## Verify Deployment

### Step 1: Check Pod Status

```bash
# View pods
kubectl get pods -n alpha

# Check pod logs
kubectl logs -f deployment/fuelserver-server -n alpha

# Describe pod for detailed status
kubectl describe pods -n alpha -l app=fuelserver-server
```

### Step 2: Test Internal Service

```bash
# Port forward to test locally
kubectl port-forward service/fuelserver-service-internal 8000:8000 -n alpha

# In another terminal, test the endpoint
curl http://localhost:8000/healthz
```

### Step 3: Get Load Balancer URL

```bash
# Get the NLB DNS name
kubectl get service fuelserver-service -n alpha -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# Get the ALB DNS name from Ingress
kubectl get ingress fuelserver-ingress -n alpha -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```

### Step 4: Test External Access

```bash
# Get ALB URL
ALB_URL=$(kubectl get ingress fuelserver-ingress -n alpha -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

# Test the endpoint
curl http://$ALB_URL/healthz
```

---

## Post-Deployment Configuration

### Step 1: Configure DNS

Update your DNS records to point to the ALB:

1. Go to your DNS provider (e.g., Route53)
2. Create/update an A record (or CNAME):
    - Name: `lht.iotiqinnovations.com`
    - Type: A (Alias) or CNAME
    - Value: ALB DNS name from previous step

For Route53:

```bash
# Get the ALB Hosted Zone ID and DNS name
ALB_DNS=$(kubectl get ingress fuelserver-ingress -n alpha -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

# Create Route53 record (example)
# Use AWS Console or CLI to create an A record alias pointing to the ALB
```

### Step 2: Test HTTPS Access

Once DNS propagates (may take 5-60 minutes):

```bash
curl https://lht.iotiqinnovations.com/healthz
```

### Step 3: Configure Monitoring (Optional)

Set up CloudWatch Container Insights:

```bash
# Install CloudWatch agent
eksctl create addon --name amazon-cloudwatch-observability --cluster fuelserver-cluster
```

### Step 4: Setup Backup Strategy

Consider implementing:

- Database backups (RDS automated backups)
- Regular ECR image tagging with versions
- ConfigMap/Secret backups in version control (encrypted)

---

## Monitoring and Troubleshooting

### View Logs

```bash
# Real-time logs from all pods
kubectl logs -f -l app=fuelserver-server -n alpha --all-containers=true

# Logs from specific pod
kubectl logs -f <pod-name> -n alpha

# Previous crashed pod logs
kubectl logs <pod-name> -n alpha --previous
```

### Check Resource Usage

```bash
# Pod resource usage
kubectl top pods -n alpha

# Node resource usage
kubectl top nodes

# HPA status
kubectl get hpa -n alpha -w
```

### Common Issues and Solutions

#### 1. Pods Not Starting (ImagePullBackOff)

```bash
# Check pod events
kubectl describe pod <pod-name> -n alpha

# Verify ECR permissions
# Recreate ECR pull secret if needed
kubectl delete secret ecr-registry-secret -n alpha
# Then recreate (see Step 5 in Configure Kubernetes Manifests)
```

#### 2. Health Check Failures

```bash
# Check pod logs
kubectl logs -l app=fuelserver-server -n alpha

# Verify health endpoint
kubectl port-forward <pod-name> 8000:8000 -n alpha
curl http://localhost:8000/healthz
```

#### 3. LoadBalancer Not Provisioning

```bash
# Check service events
kubectl describe service fuelserver-service -n alpha

# Verify AWS Load Balancer Controller
kubectl logs -n kube-system deployment/aws-load-balancer-controller
```

#### 4. Ingress Not Working

```bash
# Check Ingress status
kubectl describe ingress fuelserver-ingress -n alpha

# Verify ALB Controller logs
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller

# Check certificate ARN is correct
kubectl get ingress fuelserver-ingress -n alpha -o yaml | grep certificate-arn
```

### Useful Commands

```bash
# Get all resources in namespace
kubectl get all -n alpha

# Execute command in pod
kubectl exec -it <pod-name> -n alpha -- /bin/sh

# Copy files from pod
kubectl cp <pod-name>:/path/to/file ./local-file -n alpha

# Scale deployment manually
kubectl scale deployment fuelserver-server --replicas=3 -n alpha

# Restart deployment (rolling restart)
kubectl rollout restart deployment/fuelserver-server -n alpha

# Check rollout status
kubectl rollout status deployment/fuelserver-server -n alpha

# Rollback to previous version
kubectl rollout undo deployment/fuelserver-server -n alpha
```

### Delete Resources (Cleanup)

```bash
# Delete specific resources
kubectl delete -f kube/ingress.yaml
kubectl delete -f kube/service.yaml
kubectl delete -f kube/deployment.yaml
kubectl delete -f kube/hpa.yaml
kubectl delete -f kube/configmap.yaml
kubectl delete -f kube/secret.yaml

# OR delete all at once
kubectl delete namespace alpha
```

---

## CI/CD Integration (Optional)

For automated deployments, consider:

1. **GitHub Actions / GitLab CI**:

    - Build Docker image on push
    - Push to ECR
    - Update Kubernetes deployment

2. **ArgoCD**:

    - GitOps-based continuous delivery
    - Automatic sync with Git repository

3. **AWS CodePipeline**:
    - Native AWS CI/CD solution
    - Integrates with ECR and EKS

Example GitHub Actions workflow:

```yaml
name: Deploy to EKS
on:
    push:
        branches: [main]

jobs:
    deploy:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v2

            - name: Configure AWS credentials
              uses: aws-actions/configure-aws-credentials@v1
              with:
                  aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
                  aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
                  aws-region: ap-south-1

            - name: Login to ECR
              run: |
                  aws ecr get-login-password --region ap-south-1 | \
                  docker login --username AWS --password-stdin ${{ secrets.ECR_REGISTRY }}

            - name: Build and push
              run: |
                  cd dist
                  docker build -t fuelserver-server:${{ github.sha }} -f DOCKERFILE-LHT .
                  docker tag fuelserver-server:${{ github.sha }} ${{ secrets.ECR_REGISTRY }}/fuelserver-server:latest
                  docker push ${{ secrets.ECR_REGISTRY }}/fuelserver-server:latest

            - name: Update kubeconfig
              run: aws eks update-kubeconfig --name fuelserver-cluster --region ap-south-1

            - name: Deploy to EKS
              run: |
                  kubectl rollout restart deployment/fuelserver-server -n alpha
```

---

## Security Best Practices

1. **Use Secrets Manager**: Store sensitive data in AWS Secrets Manager instead of Kubernetes secrets
2. **RBAC**: Implement proper Role-Based Access Control
3. **Network Policies**: Configure network policies to restrict pod-to-pod communication
4. **Pod Security Standards**: Enable Pod Security Standards in your cluster
5. **Regular Updates**: Keep EKS, node images, and application dependencies updated
6. **Image Scanning**: Enable ECR image scanning for vulnerabilities
7. **Audit Logging**: Enable EKS audit logs and CloudTrail

---

## Support and Additional Resources

- [EKS Documentation](https://docs.aws.amazon.com/eks/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [AWS Load Balancer Controller](https://kubernetes-sigs.github.io/aws-load-balancer-controller/)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)

---

## Quick Reference

### Essential Variables to Configure

| Variable        | Location           | Description                                                           |
| --------------- | ------------------ | --------------------------------------------------------------------- |
| ECR_REGISTRY    | Multiple files     | Your ECR registry URI (825765424633.dkr.ecr.ap-south-1.amazonaws.com) |
| CERTIFICATE_ARN | ingress.yaml       | ACM certificate ARN for HTTPS                                         |
| DOMAIN_NAME     | ingress.yaml       | Your domain (lht.iotiqinnovations.com)                                |
| CLUSTER_NAME    | AWS/kubectl config | Your EKS cluster name                                                 |
| AWS_REGION      | AWS config         | ap-south-1 (or your region)                                           |

### Deployment Checklist

- [ ] EKS cluster created and accessible
- [ ] ECR repository created
- [ ] AWS Load Balancer Controller installed
- [ ] SSL certificate created in ACM
- [ ] Namespace created (`alpha`)
- [ ] `.env.production` file created with secrets
- [ ] Docker image built and pushed to ECR
- [ ] Deployment YAML updated with ECR image URI
- [ ] Secrets configured in `secret.yaml`
- [ ] Certificate ARN added to `ingress.yaml`
- [ ] Domain name updated in `ingress.yaml`
- [ ] ConfigMap reviewed and applied
- [ ] All Kubernetes resources applied
- [ ] DNS records configured
- [ ] HTTPS working correctly
- [ ] Health checks passing
- [ ] Monitoring configured

---

## Critical Configuration Issues & Solutions

### Issue 1: RDS PostgreSQL SSL Connection Error

**Error:**

```
PostgreSQL connection failed: no pg_hba.conf entry for host "X.X.X.X", user "aleph", database "alephprod", no encryption
```

**Solution:**
Add `sslmode=no-verify` to your database connection strings in `kube/secret.yaml`:

```yaml
POSTGRES_DB_URI: "postgres://user:pass@host:5432/db?sslmode=no-verify&connection_limit=100&pool_timeout=30&minimum_pool_size=20"
```

**Why:** AWS RDS requires SSL connections from external sources. Using `sslmode=no-verify` enables SSL without certificate verification.

---

### Issue 2: AWS IoT Permission Denied

**Error:**

```
User: arn:aws:iam::ACCOUNT:user/aleph-stack is not authorized to perform: iot:ListThings
```

**Solution:**
Attach the `AWSIoTFullAccess` policy to your IAM user:

```bash
aws iam attach-user-policy \
  --user-name aleph-stack \
  --policy-arn arn:aws:iam::aws:policy/AWSIoTFullAccess
```

**Note:** The `AWSIoTDataAccess` policy only allows pub/sub operations, not management operations like ListThings.

---

### Issue 3: ACM Certificate Not Working with ALB

**Error:**

```
UnsupportedCertificate: The certificate must have a fully-qualified domain name, a supported signature, and a supported key size
```

**Cause:** Certificate is in `PENDING_VALIDATION` status

**Solution:**

1. Check certificate status:

```bash
aws acm describe-certificate \
  --certificate-arn arn:aws:acm:REGION:ACCOUNT:certificate/CERT_ID \
  --region REGION \
  --query "Certificate.Status"
```

2. If `PENDING_VALIDATION`, add the CNAME validation record to Route 53:

```bash
# Get validation record
aws acm describe-certificate \
  --certificate-arn YOUR_CERT_ARN \
  --region REGION \
  --query "Certificate.DomainValidationOptions[0].ResourceRecord"

# Add the CNAME record shown above to your hosted zone
```

3. Wait 5-30 minutes for validation to complete

4. Verify status changed to `ISSUED` before deploying ingress

**Temporary Workaround:** Remove SSL redirect from ingress to use HTTP while waiting for certificate validation

---

### Issue 4: Domain Not Resolving

**Error:** Cannot access application via domain name

**Solution:**

1. Get ALB DNS name:

```bash
kubectl get ingress -n alpha -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}'
```

2. Create DNS record in Route 53:

```bash
# Get hosted zone ID
aws route53 list-hosted-zones --query "HostedZones[?Name=='yourdomain.com.'].Id" --output text

# Create A record (Alias) or CNAME record
aws route53 change-resource-record-sets \
  --hosted-zone-id YOUR_ZONE_ID \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "lht.yourdomain.com",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [{"Value": "ALB_DNS_NAME"}]
      }
    }]
  }'
```

3. Wait 5-10 minutes for DNS propagation

4. Verify with:

```bash
nslookup lht.yourdomain.com
curl http://lht.yourdomain.com/healthz
```

---

### Issue 5: Pod CrashLoopBackOff

**Common Causes:**

1. **Database connection failure** - Check RDS security group allows EKS pod IPs
2. **Missing environment variables** - Verify ConfigMap and Secrets are applied
3. **AWS permissions** - Ensure IAM user has required policies
4. **Health check failures** - Verify `/healthz` endpoint works

**Debug Steps:**

```bash
# Check pod status
kubectl get pods -n alpha -l app=fuelserver-server

# View logs
kubectl logs POD_NAME -n alpha --tail=100

# Describe pod for events
kubectl describe pod POD_NAME -n alpha

# Test database connection from pod
kubectl exec -it POD_NAME -n alpha -- sh
```

---

## Post-Deployment DNS Configuration

### Step 1: Get ALB DNS Name

```bash
ALB_DNS=$(kubectl get ingress fuelserver-ingress -n alpha -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
echo $ALB_DNS
```

### Step 2: Create Route 53 DNS Record

**Option A: Using AWS Console**

1. Go to Route 53 > Hosted Zones
2. Select your domain (e.g., `iotiqinnovations.com`)
3. Create Record:
    - Record name: `lht`
    - Record type: `A - Routes traffic to an IPv4 address and some AWS resources`
    - Toggle "Alias" ON
    - Route traffic to: "Alias to Application and Classic Load Balancer"
    - Region: `ap-south-1`
    - Load Balancer: Select your ALB
    - Click "Create records"

**Option B: Using CLI**

```bash
# For A record (Alias)
aws route53 change-resource-record-sets \
  --hosted-zone-id Z08052461ODUA2HLRGG77 \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "lht.iotiqinnovations.com",
        "Type": "A",
        "AliasTarget": {
          "HostedZoneId": "ZP97RAFLXTNZK",
          "DNSName": "'$ALB_DNS'",
          "EvaluateTargetHealth": false
        }
      }
    }]
  }'

# OR for CNAME record
aws route53 change-resource-record-sets \
  --hosted-zone-id Z08052461ODUA2HLRGG77 \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "lht.iotiqinnovations.com",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [{"Value": "'$ALB_DNS'"}]
      }
    }]
  }'
```

### Step 3: Verify DNS Propagation

```bash
# Check DNS resolution
nslookup lht.iotiqinnovations.com

# Test HTTP endpoint
curl http://lht.iotiqinnovations.com/healthz

# Test WebSocket endpoint
wscat -c ws://lht.iotiqinnovations.com:8080
```

---

## Using the Deployment Script

The `deploy.sh` script provides an interactive menu for common tasks:

```bash
cd kube
chmod +x deploy.sh
./deploy.sh
```

**Menu Options:**

1. Full Deployment - Complete build and deploy process
2. Build and Push - Only build Docker image and push to ECR
3. Deploy Resources - Only deploy Kubernetes manifests
4. Configure kubectl - Setup kubectl for EKS access
5. Update Config/Secrets - Apply ConfigMap and Secret changes
6. Rolling Restart - Restart deployment with zero downtime
7. View Status - Show pod, service, ingress, and HPA status
8. View Logs - Stream application logs
9. **Create DNS Record - Automatically create Route 53 record for ALB**
10. **Check Certificate - Verify ACM certificate validation status**
11. Cleanup - Delete all deployed resources
12. Check Prerequisites - Verify required tools are installed

---

**Last Updated:** October 1, 2025
**Version:** 1.1.0
