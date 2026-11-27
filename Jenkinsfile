pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    timestamps()
  }

  environment {
    APP_IMAGE_NAME = 'bluells/aegis-cyber'
    EC2_HOST       = '50.16.123.15'
    EC2_USER       = 'ec2-user'
    DEPLOY_DIR     = '/home/ec2-user/aegis'
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Version') {
      steps {
        script {
          // Fail hard if git is unavailable — reproducible versions matter.
          def sha = sh(
            script: 'git rev-parse --short=7 HEAD',
            returnStdout: true
          ).trim()
          env.APP_VERSION = "${env.BUILD_NUMBER}-${sha}"
          env.APP_IMAGE   = "${env.APP_IMAGE_NAME}:${env.APP_VERSION}"
          echo "Building image: ${env.APP_IMAGE}"
        }
      }
    }

    stage('Build image with Docker Compose') {
      steps {
        sh '''
          set -e
          docker compose build app

          # Safety net: if the compose file doesn't already tag with $APP_IMAGE,
          # retag whatever compose built so the push step has something to push.
          if ! docker image inspect "$APP_IMAGE" >/dev/null 2>&1; then
            echo "Compose did not tag image as $APP_IMAGE — retagging."
            SVC_IMAGE="$(docker compose config --images | head -n1)"
            docker tag "$SVC_IMAGE" "$APP_IMAGE"
          fi

          # Hard-assert the tag exists before we move on.
          docker image inspect "$APP_IMAGE" >/dev/null
          echo "Built $APP_IMAGE"
        '''
      }
    }

    stage('Push versioned image to Docker Hub') {
      steps {
        withCredentials([
          usernamePassword(
            credentialsId: 'docker-creds',
            usernameVariable: 'DH_USER',
            passwordVariable: 'DH_TOKEN'
          )
        ]) {
          sh '''
            set -e
            echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin

            docker push "$APP_IMAGE"

            docker tag  "$APP_IMAGE" "$APP_IMAGE_NAME:latest"
            docker push "$APP_IMAGE_NAME:latest"

            docker logout
          '''
        }
      }
    }

    stage('Deploy to EC2') {
      steps {
        withCredentials([
          sshUserPrivateKey(
            credentialsId: 'ec2-ssh-key',
            keyFileVariable: 'EC2_KEY'
          ),
          usernamePassword(
            credentialsId: 'docker-creds',
            usernameVariable: 'DH_USER',
            passwordVariable: 'DH_TOKEN'
          )
        ]) {
          sh '''
            set -e
            TARGET="$EC2_USER@$EC2_HOST"

            # 1) Ensure remote project directory exists
            ssh -o StrictHostKeyChecking=accept-new -o BatchMode=yes -i "$EC2_KEY" \
              "$TARGET" "mkdir -p '$DEPLOY_DIR'"

            # 2) Ship the compose file (source of truth stays in git)
            scp -o StrictHostKeyChecking=accept-new -o BatchMode=yes -i "$EC2_KEY" \
              docker-compose.yml "$TARGET:$DEPLOY_DIR/docker-compose.yml"

            # 3) Authenticate Docker on EC2 (password over stdin, never argv)
            echo "$DH_TOKEN" | ssh -o StrictHostKeyChecking=accept-new -o BatchMode=yes -i "$EC2_KEY" \
              "$TARGET" "docker login -u '$DH_USER' --password-stdin"

            # 4) Pull, recreate (zero-downtime swap), health-check, logout
            ssh -o StrictHostKeyChecking=accept-new -o BatchMode=yes -i "$EC2_KEY" \
              "$TARGET" "
                set -e
                cd '$DEPLOY_DIR'
                export APP_IMAGE='$APP_IMAGE'
                export COMPOSE_PROJECT_NAME=aegis-cyber

                docker compose pull app
                docker compose up -d --force-recreate --remove-orphans app

                # Health check: container must be up 5s after recreate
                sleep 5
                if ! docker compose ps app | grep -q ' Up '; then
                  echo 'ERROR: container is not running after deploy'
                  docker compose logs --tail=100 app || true
                  docker logout || true
                  exit 1
                fi

                docker image prune -f
                docker logout || true
              "
          '''
        }
      }
    }
  }

  post {
    success {
      echo "Successfully deployed ${env.APP_IMAGE} to ${env.EC2_USER}@${env.EC2_HOST}"
    }
    failure {
      echo 'Pipeline failed. Check the Jenkins console output for details.'
    }
    always {
      sh 'docker logout >/dev/null 2>&1 || true'
    }
  }
}