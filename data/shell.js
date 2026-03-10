// SHELL.JS — 45 cards
const SHELL_CARDS = [
  {id:'sh-001',topic:'shell',category:'Basics',difficulty:1,isInterview:false,q:'What is the difference between sh, bash, zsh, and dash?',a:'sh: POSIX standard shell.\nbash: sh superset with extras (arrays, [[]]).\nzsh: bash superset + interactive features.\ndash: lightweight POSIX sh (faster, used in /bin/sh on Ubuntu).',explanation:'`bash` is the most common scripting shell. `/bin/sh` on Ubuntu actually points to `dash` (faster for scripts). `zsh` is popular for interactive use (Oh My Zsh). Always use `#!/usr/bin/env bash` in scripts that use bash features. Scripts using only POSIX sh are more portable.',example:`#!/usr/bin/env bash    # bash script
#!/bin/sh              # POSIX portable
bash --version
echo $SHELL            # your current shell`},
  {id:'sh-002',topic:'shell',category:'Variables',difficulty:1,isInterview:false,q:'How do you declare and use variables in bash?',a:'VAR="value"   (no spaces around =)\nAccess: $VAR or ${VAR}',explanation:'No spaces around `=`. Access with `$VAR` or `\${VAR}` (braces needed when adjacent to text). Always quote variables: `"$VAR"` — handles spaces and special chars. `readonly VAR` makes it immutable. `unset VAR` deletes it.',example:`NAME="Alice"
echo "Hello $NAME"
echo "Hello \${NAME}s"       # → Hello Alices
FILE="my file.txt"
cat "$FILE"                 # quotes handle space`},
  {id:'sh-003',topic:'shell',category:'Variables',difficulty:2,isInterview:false,q:'What are special variables in bash? ($0, $1, $@, $#, $?, $$)',a:'$0=script name, $1-$9=args, $@=all args, $#=arg count, $?=last exit code, $$=PID',explanation:'Essential special vars: `$0`=script name, `$1`..`$9`=positional args, `$@`=all args as separate words (use this), `$*`=all args as one word, `$#`=number of args, `$?`=last command exit status, `$$`=script PID, `$!`=last background PID.',example:`#!/usr/bin/env bash
echo "Script: $0"
echo "First arg: $1"
echo "All args: $@"
echo "Arg count: $#"
ls /nonexistent
echo "Exit code: $?"   # prints 2`},
  {id:'sh-004',topic:'shell',category:'Conditionals',difficulty:2,isInterview:false,q:'What are the file test operators in bash?',a:'-f: file exists\n-d: directory exists\n-r/-w/-x: readable/writable/executable\n-z: string empty\n-n: string non-empty',explanation:'File tests are used constantly in scripts. `[[ -f "$FILE" ]]` not `[ -f "$FILE" ]` (double brackets are safer in bash). Combine: `[[ -f "$f" && -r "$f" ]]`. String tests: `-z` (empty), `-n` (non-empty), `=` (equal), `!=` (not equal). Numeric: `-eq`, `-ne`, `-lt`, `-gt`, `-le`, `-ge`.',example:`if [[ -f "/etc/nginx/nginx.conf" ]]; then
  echo "nginx installed"
fi
[[ -d "$DIR" ]] || mkdir -p "$DIR"   # create if missing
[[ -z "$VAR" ]] && echo "VAR is empty"`},
  {id:'sh-005',topic:'shell',category:'Loops',difficulty:2,isInterview:false,q:'Write a for loop that processes all .log files in a directory',a:'for file in /var/log/*.log; do\n  echo "$file"\ndone',explanation:'Glob expansion happens before the loop. Quote `"$file"` to handle spaces in filenames. `for i in {1..10}` for numeric ranges. `for i in $(seq 1 100)` for large ranges. `continue` skips to next iteration, `break` exits loop.',example:`for logfile in /var/log/*.log; do
  [[ -f "$logfile" ]] || continue   # skip if no match
  lines=$(wc -l < "$logfile")
  echo "$logfile: $lines lines"
done`},
  {id:'sh-006',topic:'shell',category:'Loops',difficulty:2,isInterview:false,q:'How do you read a file line by line in bash?',a:'while IFS= read -r line; do\n  echo "$line"\ndone < filename',explanation:'`IFS=` prevents trimming whitespace. `-r` prevents backslash interpretation. This is the ONLY correct way to read files line by line. Never use `for line in $(cat file)` — it splits on spaces, not newlines.',example:`while IFS= read -r line; do
  echo "Processing: $line"
done < /etc/hosts

# Or from a command:
while IFS= read -r line; do
  echo "$line"
done < <(grep ERROR app.log)`},
  {id:'sh-007',topic:'shell',category:'Functions',difficulty:2,isInterview:false,q:'How do you write and call a bash function?',a:'function_name() { commands; }\nCall: function_name arg1 arg2',explanation:'Functions must be defined before use. Args: `$1`, `$2`, etc. (local to the function). `local VAR` for local variables — without `local`, variables are global! Return values are exit codes (0=success). Use `echo` + command substitution to "return" strings.',example:`log() {
  local level="$1"
  local msg="$2"
  echo "[$(date +%H:%M:%S)] [$level] $msg"
}
log "INFO" "Starting deploy"
log "ERROR" "Deploy failed"`},
  {id:'sh-008',topic:'shell',category:'Error Handling',difficulty:3,isInterview:true,q:'What does `set -euo pipefail` do and why is it essential?',a:'-e: exit on error\n-u: error on unset variable\n-o pipefail: fail if any command in pipe fails',explanation:'Without these, bash silently ignores errors. `-e` exits on non-zero exit code. `-u` catches typos like `$USRE` (treated as error not empty string). `-o pipefail` makes `fail_cmd | tee log` fail (without it, pipe exit code is the last command\'s). Add to every script.',example:`#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'    # also set safe IFS

# Now these are caught:
echo $UNDEFINED_VAR   # -u catches
false | tee log.txt   # -o pipefail catches
false && true         # -e catches`,interviewTip:'Shows bash scripting maturity. Also mention: `trap ERR` to catch errors, `trap EXIT` for cleanup.'},
  {id:'sh-009',topic:'shell',category:'Error Handling',difficulty:3,isInterview:false,q:'How do you use `trap` for cleanup in bash scripts?',a:'trap "cleanup_function" EXIT SIGINT SIGTERM',explanation:'`trap` registers a command/function to run when a signal is received or the script exits. `EXIT` catches any exit (normal, error, or signal). Use for: removing temp files, releasing locks, sending failure notifications. Define trap early, before any work that needs cleanup.',example:`#!/usr/bin/env bash
set -euo pipefail
TMPFILE=$(mktemp)
cleanup() {
  rm -f "$TMPFILE"
  echo "Cleaned up"
}
trap cleanup EXIT SIGINT SIGTERM
# ... script work using $TMPFILE ...
# cleanup() runs automatically on any exit`},
  {id:'sh-010',topic:'shell',category:'String Processing',difficulty:3,isInterview:false,q:'What is parameter expansion in bash? Give 4 examples.',a:'${VAR:-default}  use default if unset\n${VAR#prefix}    strip prefix\n${VAR%suffix}    strip suffix\n${#VAR}          string length',explanation:'Parameter expansion is powerful string manipulation without external tools. `\${VAR:-default}` uses default if VAR is unset or empty. `\${VAR:=default}` also assigns. `\${VAR##*/}` strips longest prefix (basename). `\${VAR%.*}` strips extension. `\${VAR/old/new}` substitution. Faster than calling sed/awk for simple transformations.',example:`FILE="/var/log/app.log"
echo \${FILE##*/}        # → app.log (basename)
echo \${FILE%.*}         # → /var/log/app (no ext)
NAME="\${FILE##*/}"
echo \${NAME%.log}       # → app
PORT=\${PORT:-8080}      # default if unset
echo \${#FILE}           # → 16 (length)`},
  {id:'sh-011',topic:'shell',category:'Arrays',difficulty:3,isInterview:false,q:'How do you use arrays in bash?',a:'ARR=(a b c)\n${ARR[0]}, ${ARR[@]}, ${#ARR[@]}',explanation:'Bash arrays are zero-indexed. `\${ARR[@]}` expands all elements (quote it: `"\${ARR[@]}"`). `\${#ARR[@]}` gives count. Append: `ARR+=(d)`. Delete element: `unset ARR[1]`. `declare -A` for associative arrays. Loop: `for item in "\${ARR[@]}"; do`',example:`SERVERS=("web1" "web2" "db1")
echo \${SERVERS[0]}         # web1
echo \${#SERVERS[@]}        # 3
for s in "\${SERVERS[@]}"; do
  echo "Pinging $s..."
  ping -c1 "$s" || echo "$s is down"
done`},
  {id:'sh-012',topic:'shell',category:'Subshells',difficulty:3,isInterview:false,q:'What is command substitution and process substitution?',a:'Command sub: VAR=$(cmd)\nProcess sub: diff <(cmd1) <(cmd2)',explanation:'**Command substitution** `$(cmd)` runs `cmd` and substitutes its output. Nested: `$(outer $(inner))`. **Process substitution** `<(cmd)` makes command output available as a file path (named pipe). Used when a command expects a file argument. Both run in subshells — variable changes don\'t affect the parent.',example:`DATE=$(date +%Y-%m-%d)
COUNT=$(ls /var/log/*.log | wc -l)
HOSTNAME=$(hostname)

# Process substitution:
diff <(sort file1.txt) <(sort file2.txt)
comm -23 <(sort a.txt) <(sort b.txt)  # lines only in a`},
  {id:'sh-013',topic:'shell',category:'Regex',difficulty:3,isInterview:false,q:'How do you use regex in bash?',a:'[[ "$str" =~ pattern ]]  — bash native regex\n${BASH_REMATCH[@]}  — capture groups',explanation:'`=~` in `[[ ]]` does regex matching. Capture groups go into `\${BASH_REMATCH[@]}`. Pattern must NOT be quoted. For complex text processing, `grep -E`, `sed`, or `awk` are usually more appropriate.',example:`IP="192.168.1.42"
if [[ "$IP" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+)\.([0-9]+)$ ]]; then
  echo "Valid IP"
  echo "Octet 1: \${BASH_REMATCH[1]}"
fi

# Validate email format:
[[ "$EMAIL" =~ ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$ ]]`},
  {id:'sh-014',topic:'shell',category:'Practical',difficulty:3,isInterview:true,q:'Write a script that checks if a service is running and restarts it if not',a:'Use pgrep or systemctl is-active, then restart with systemctl start',explanation:'Health check + auto-restart is a common DevOps automation pattern. Use `systemctl is-active` for systemd services. Log actions. Add to cron for periodic checks. In production, prefer `systemd`\'s built-in restart policy (`Restart=on-failure`) over custom scripts.',example:`#!/usr/bin/env bash
set -euo pipefail
SERVICE="nginx"
if ! systemctl is-active --quiet "$SERVICE"; then
  echo "$(date): $SERVICE is down, restarting..." | tee -a /var/log/watchdog.log
  systemctl start "$SERVICE"
  echo "$(date): $SERVICE restarted" >> /var/log/watchdog.log
fi`},
  {id:'sh-015',topic:'shell',category:'Practical',difficulty:4,isInterview:true,q:'How do you make a bash script accept named arguments (flags)?',a:'Use getopts for short flags (-v, -f filename) or manual parsing for long flags (--verbose)',explanation:'`getopts` handles POSIX short options (`-v`, `-f file`). For long options (`--verbose`, `--file`), use `getopt` or manual `while/case` loop. Always validate required arguments and provide usage/help messages.',example:`#!/usr/bin/env bash
usage() { echo "Usage: $0 [-v] [-f file]"; exit 1; }
VERBOSE=false; FILE=""
while getopts "vf:h" opt; do
  case $opt in
    v) VERBOSE=true ;;
    f) FILE="$OPTARG" ;;
    h|?) usage ;;
  esac
done
[[ -z "$FILE" ]] && usage
$VERBOSE && echo "Verbose mode: processing $FILE"`},
];
const SHELL_CHEAT = [
  {title:'Script Header',color:'#4ecdc4',items:[
    {cmd:'#!/usr/bin/env bash',              desc:'Portable shebang'},
    {cmd:'set -euo pipefail',               desc:'Strict error handling'},
    {cmd:'IFS=$\'\\n\\t\'',                   desc:'Safe IFS'},
    {cmd:'trap cleanup EXIT',               desc:'Run cleanup on any exit'},
  ]},
  {title:'Variables',color:'#3dff7a',items:[
    {cmd:'VAR="value"',                     desc:'Assign (no spaces around =)'},
    {cmd:'${VAR:-default}',                 desc:'Use default if unset'},
    {cmd:'${VAR##*/}',                      desc:'Strip path (basename)'},
    {cmd:'${VAR%.*}',                       desc:'Strip extension'},
    {cmd:'${#VAR}',                         desc:'String length'},
    {cmd:'readonly VAR',                    desc:'Make immutable'},
  ]},
  {title:'Control Flow',color:'#ffd43b',items:[
    {cmd:'if [[ -f "$f" ]]; then',          desc:'File exists check'},
    {cmd:'[[ -z "$v" ]] && echo empty',     desc:'If variable empty'},
    {cmd:'for f in *.log; do...done',       desc:'Loop over files'},
    {cmd:'while IFS= read -r line',         desc:'Read file line by line'},
    {cmd:'case "$var" in p) ;; esac',       desc:'Pattern matching'},
  ]},
  {title:'Functions',color:'#b066ff',items:[
    {cmd:'func() { local x="$1"; }',        desc:'Function with local var'},
    {cmd:'result=$(func args)',              desc:'Capture function output'},
    {cmd:'return 0 / return 1',             desc:'Success / failure'},
  ]},
  {title:'Practical',color:'#ff8c42',items:[
    {cmd:'$(command)',                       desc:'Command substitution'},
    {cmd:'diff <(cmd1) <(cmd2)',             desc:'Process substitution'},
    {cmd:'2>/dev/null',                     desc:'Suppress errors'},
    {cmd:'command || fallback_cmd',         desc:'Run fallback on failure'},
    {cmd:'command && next_cmd',             desc:'Run next only on success'},
  ]},
];

// Export to window scope for dynamic script loading
window.SHELL_CARDS = SHELL_CARDS;
window.SHELL_CHEAT = SHELL_CHEAT;
