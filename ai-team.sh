#!/bin/bash

SESSION="ai-team"

# start ollama if not running
if ! pgrep -x "ollama" > /dev/null
then
  echo "Starting Ollama..."
  ollama serve > /dev/null 2>&1 &
  sleep 2
fi

# create tmux session
tmux new-session -d -s $SESSION

# rename window
tmux rename-window -t $SESSION "AI Team"

# pane 1 - planner
tmux send-keys -t $SESSION "echo 'Planner Agent'; claude" C-m

# pane 2 - frontend
tmux split-window -h
tmux send-keys "echo 'Frontend Agent'; claude" C-m

# pane 3 - api
tmux split-window -v
tmux send-keys "echo 'API Agent'; claude" C-m

# pane 4 - test
tmux select-pane -t 0
tmux split-window -v
tmux send-keys "echo 'Test Agent'; claude" C-m

# pane 5 - reviewer
tmux select-pane -t 1
tmux split-window -v
tmux send-keys "echo 'Reviewer Agent'; claude" C-m

# arrange layout
tmux select-layout tiled

# attach
tmux attach -t $SESSION