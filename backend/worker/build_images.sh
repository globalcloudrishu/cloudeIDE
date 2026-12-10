#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

docker build -t codeforge-python:latest -f "$SCRIPT_DIR/docker/Dockerfile.python" "$SCRIPT_DIR/docker"
docker build -t codeforge-c:latest      -f "$SCRIPT_DIR/docker/Dockerfile.c"      "$SCRIPT_DIR/docker"
docker build -t codeforge-cpp:latest    -f "$SCRIPT_DIR/docker/Dockerfile.cpp"    "$SCRIPT_DIR/docker"
docker build -t codeforge-java:latest   -f "$SCRIPT_DIR/docker/Dockerfile.java"   "$SCRIPT_DIR/docker"
docker build -t codeforge-node:latest   -f "$SCRIPT_DIR/docker/Dockerfile.javascript" "$SCRIPT_DIR/docker"
