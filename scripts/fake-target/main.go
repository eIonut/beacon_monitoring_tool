package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"sync"
	"time"
)

type controlRequest struct {
	Status   int    `json:"status"`
	DelayMs  int    `json:"delay_ms"`
	Location string `json:"location"`
}

type Settings struct {
	Status   int
	DelayMs  int
	Location string
}

var (
	mu       sync.Mutex
	settings Settings = Settings{Status: 200, DelayMs: 0}
)

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("/", handleTarget)
	mux.HandleFunc("POST /_control", handleControl)

	log.Fatal(http.ListenAndServe(":9000", mux))
}

func handleTarget(w http.ResponseWriter, r *http.Request) {
	mu.Lock()
	s := settings
	mu.Unlock()

	if s.DelayMs > 0 {
		time.Sleep(time.Duration(s.DelayMs) * time.Millisecond)
	}

	if s.Status >= 300 && s.Status < 400 && s.Location != "" {
		w.Header().Set("Location", s.Location)
	}

	w.WriteHeader(s.Status)
	if _, err := fmt.Fprintf(w, "status %d\n", s.Status); err != nil {
	log.Println("write body:", err)
}
}

func handleControl(w http.ResponseWriter, r *http.Request) {
	var req controlRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON", http.StatusBadRequest)
		return
	}

	if err := isStatusCodeValid(req.Status); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	mu.Lock()
	settings.Status = req.Status
	settings.DelayMs = req.DelayMs
	settings.Location = req.Location
	mu.Unlock()

	log.Println(req.Status, req.DelayMs, req.Location)
}

func isStatusCodeValid(statusCode int) error {
	if statusCode < 200 || statusCode > 599 {
		return fmt.Errorf("invalid status code %d", statusCode)
	}

	return nil
}
