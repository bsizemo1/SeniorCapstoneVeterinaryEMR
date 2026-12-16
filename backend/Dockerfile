# Build stage
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# -Xint disables the JIT entirely, forcing pure bytecode interpretation.
# QEMU's x86_64 emulation on Apple Silicon crashes on multiple different
# JIT-compiled instruction sequences (AVX crypto, unaligned memory access
# intrinsics); disabling the JIT sidesteps all of them at once. Slower build,
# but reliable. Only affects this build stage, not the deployed runtime.
ENV MAVEN_OPTS="-Xint"
RUN mvn clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/vetApp-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
