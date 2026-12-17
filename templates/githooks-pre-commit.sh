#!/bin/sh
# Strażnik: Git uruchamia go przed każdym commitem. Błąd zatrzymuje commit.
# Włączenie, raz po sklonowaniu: git config core.hooksPath .githooks

stop() {
	echo
	echo "EN  Commit stopped. $1"
	echo "PL  Commit zatrzymany. $2"
	exit 1
}

deno fmt --check --quiet || stop "To fix the formatting: deno fmt" "Aby poprawić format: deno fmt"
deno lint --quiet || stop "Fix the errors listed above." "Popraw błędy wypisane wyżej."
