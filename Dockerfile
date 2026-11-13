# =====================================================================
# SECURE VAULT - ROOT DOCKERFILE CHO RENDER CLOUD (TỐI ƯU 512MB RAM)
# =====================================================================

FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app
COPY backend/pom.xml .
COPY backend/src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/secure-vault-backend-*.jar app.jar

ENV PORT=8080
ENV JAVA_TOOL_OPTIONS="-Xms128m -Xmx384m -XX:+UseG1GC"

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_TOOL_OPTIONS -jar app.jar --server.port=${PORT}"]

