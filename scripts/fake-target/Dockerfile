# Stage 1: build
FROM golang:1.25 AS build
WORKDIR /src

COPY go.mod ./
RUN go mod download

COPY scripts/fake-target ./scripts/fake-target
RUN CGO_ENABLED=0 go build -o /fake-target ./scripts/fake-target

# Stage 2: run
FROM gcr.io/distroless/static-debian12
COPY --from=build /fake-target /fake-target
EXPOSE 9000
ENTRYPOINT ["/fake-target"]