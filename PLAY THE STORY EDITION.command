#!/bin/bash
# Double-click to play. Leave this window open while you play, and close it when you are done.
cd "$(dirname "$0")" || exit 1
PORT=8300
(sleep 1; open "http://localhost:$PORT/") &
python3 -m http.server $PORT --bind 127.0.0.1
