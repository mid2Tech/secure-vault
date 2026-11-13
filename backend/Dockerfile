# =====================================================================
# SECURE VAULT - DOCKERFILE CHO RENDER CLOUD (TỐI ƯU 512MB RAM)
# =====================================================================

# Stage 1: Build JAR từ mã nguồn
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Copy pom.xml và source code
COPY pom.xml .
COPY src ./src

# Đóng gói file JAR
RUN mvn clean package -DskipTests

# Stage 2: Runtime Container siêu nhẹ (Alpine Linux)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy JAR từ builder
COPY --from=builder /app/target/secure-vault-backend-*.jar app.jar

# Cấu hình biến môi trường và giới hạn RAM phù hợp Render Free Tier (512MB)
ENV PORT=8080
ENV JAVA_TOOL_OPTIONS="-Xms128m -Xmx384m -XX:+UseG1GC"

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_TOOL_OPTIONS -jar app.jar --server.port=${PORT}"]

