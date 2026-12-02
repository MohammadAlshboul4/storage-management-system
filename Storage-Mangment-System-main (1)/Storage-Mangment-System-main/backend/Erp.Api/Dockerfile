# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore using locked dependency graph for reproducible builds
COPY global.json Directory.Build.props Directory.Packages.props .editorconfig ./
COPY Erp.Core/Erp.Core.csproj Erp.Core/packages.lock.json ./Erp.Core/
COPY Erp.Api/Erp.Api.csproj Erp.Api/packages.lock.json ./Erp.Api/
RUN dotnet restore Erp.Api/Erp.Api.csproj --locked-mode

# Copy source and publish Release build
COPY Erp.Core/ ./Erp.Core/
COPY Erp.Api/ ./Erp.Api/
RUN dotnet publish Erp.Api/Erp.Api.csproj \
    --no-restore \
    --configuration Release \
    --output /app/publish \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Prepare writable directories for non-root app user (logs and uploaded invoices)
RUN mkdir -p /app/logs /app/storage/invoices \
    && chown -R app:app /app/logs /app/storage

USER app

COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "Erp.Api.dll"]
