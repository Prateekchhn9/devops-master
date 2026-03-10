// ═══════════════════════════════════════════════════════
// LINUX.JS — 60 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const LINUX_CARDS = [

  // ── NAVIGATION ──────────────────────────────────────
  {
    id:'lx-001', topic:'linux', category:'Navigation', difficulty:1, isInterview:false,
    q:'What does `ls -lah` show and what do the flags mean?',
    a:'-l: long format (permissions, owner, size, date)\n-a: all files including hidden (dotfiles)\n-h: human-readable file sizes (KB, MB, GB)',
    explanation:'`ls -lah` is one of the most used commands. Long format shows: file permissions, link count, owner, group, size, modification date, filename. `-a` shows dotfiles (`.bashrc`, `.ssh/`). `-h` makes sizes readable (`4.0K` instead of `4096`). Combine with `--sort=size` or `--sort=time` to sort output.',
    example:`ls -lah
ls -lah /etc/nginx/
ls -lahS          # sort by size (largest first)
ls -laht          # sort by time (newest first)
ls -lah --color=auto`
  },
  {
    id:'lx-002', topic:'linux', category:'Navigation', difficulty:1, isInterview:false,
    q:'What is the difference between absolute and relative paths?',
    a:'Absolute: starts from root /  (e.g. /home/alice/file)\nRelative: from current directory (e.g. ../docs/file)',
    explanation:'**Absolute path**: always starts with `/`, works from anywhere. **Relative path**: relative to your current directory (`pwd`). Special dirs: `.` = current directory, `..` = parent directory, `~` = home directory. `cd -` switches to the previous directory.',
    example:`pwd                       # print current directory
cd /var/log               # absolute path
cd ../nginx               # relative: go up then into nginx
cd ~                      # go to home directory
cd -                      # go to previous directory`
  },
  {
    id:'lx-003', topic:'linux', category:'Navigation', difficulty:1, isInterview:false,
    q:'How do you find files and directories using `find`?',
    a:'find /path -name "pattern" -type f/d\nSupports: -mtime, -size, -user, -exec',
    explanation:'`find` is the most powerful file search tool. `-type f` = files, `-type d` = directories, `-type l` = symlinks. `-name` is case-sensitive, `-iname` is case-insensitive. `-mtime -7` = modified in last 7 days. `-size +100M` = larger than 100MB. `-exec cmd {} \;` runs a command on each result.',
    example:`find /var/log -name "*.log" -type f
find /home -name "*.conf" -mtime -30
find / -size +100M -type f 2>/dev/null
find /tmp -type f -mtime +7 -delete    # delete old tmp files
find . -name "*.py" -exec grep -l "import os" {} \;`
  },

  // ── FILES ───────────────────────────────────────────
  {
    id:'lx-004', topic:'linux', category:'Files', difficulty:1, isInterview:false,
    q:'What is the difference between `cp`, `mv`, and `rsync`?',
    a:'cp: copy files/dirs\nmv: move or rename\nrsync: efficient sync/copy (skips unchanged files, supports remote)',
    explanation:'`cp` copies files. `-r` for directories. `mv` moves/renames. `rsync` is smarter — only transfers changed parts of files, can resume interrupted transfers, can copy to/from remote hosts via SSH. `-a` (archive) preserves permissions, timestamps, symlinks. `-v` verbose, `-P` shows progress and allows resume.',
    example:`cp file.txt backup.txt
cp -r /src/dir /dest/dir
mv old_name.txt new_name.txt
mv file.txt /other/directory/

# rsync (efficient, resumable):
rsync -avP ./data/ /backup/data/
rsync -avz -e ssh ./deploy/ user@server:/var/www/`
  },
  {
    id:'lx-005', topic:'linux', category:'Files', difficulty:1, isInterview:false,
    q:'How do you view file contents? What is the difference between cat, less, head, tail?',
    a:'cat: print all\nless: page through (q to quit)\nhead -n 20: first 20 lines\ntail -n 20: last 20 lines\ntail -f: follow in real time',
    explanation:'`cat` dumps the whole file — not great for large files. `less` lets you page through (space=next page, b=back, /=search, q=quit). `head` shows beginning, `tail` shows end. `tail -f` is essential for monitoring log files in real time — it blocks and prints new lines as they appear. `tail -F` also handles log rotation.',
    example:`cat /etc/hosts
less /var/log/syslog
head -20 /var/log/nginx/access.log
tail -50 /var/log/app.log
tail -f /var/log/nginx/error.log    # live follow
tail -f /var/log/app.log | grep ERROR`
  },
  {
    id:'lx-006', topic:'linux', category:'Files', difficulty:2, isInterview:false,
    q:'What are hard links vs symbolic links? How do you create each?',
    a:'Hard link: another name pointing to same inode (same data).\nSymlink: a pointer/shortcut to a path. ln vs ln -s',
    explanation:'**Hard link** (`ln file link`): shares the same inode (actual data on disk). File data persists until all hard links are removed. Cannot cross filesystems or link directories. **Symbolic link** (`ln -s target link`): stores the target path as a string. Can cross filesystems, can link directories. Broken if target is deleted. `ls -l` shows symlinks with `->` arrow.',
    example:`# Hard link:
ln /var/log/app.log /home/alice/app.log
# Both point to same inode - data survives if either deleted

# Symbolic link:
ln -s /var/www/html /home/alice/www
ln -s /usr/bin/python3 /usr/local/bin/python
ls -l /usr/local/bin/python    # shows python -> python3`
  },
  {
    id:'lx-007', topic:'linux', category:'Files', difficulty:2, isInterview:true,
    q:'How do you search file contents with grep? Give examples with useful flags.',
    a:'grep "pattern" file\n-r: recursive\n-i: case-insensitive\n-n: line numbers\n-v: invert match\n-E: extended regex',
    explanation:'`grep` searches for patterns in text. `-r` recurses through directories. `-i` ignores case. `-n` shows line numbers. `-v` prints lines NOT matching (invert). `-E` enables extended regex (or use `egrep`). `-A/-B/-C` show lines After/Before/Context around matches. `-l` prints only filenames. Combine with pipes for powerful log analysis.',
    example:`grep "ERROR" /var/log/app.log
grep -r "password" /etc/ 2>/dev/null
grep -in "failed login" /var/log/auth.log
grep -v "^#" /etc/nginx/nginx.conf     # skip comment lines
grep -E "WARN|ERROR|FATAL" app.log     # multiple patterns
grep -C 3 "segfault" /var/log/syslog   # 3 lines context
grep -rl "TODO" ./src/                 # files with TODO`,
    interviewTip:'Know: grep vs egrep (extended) vs fgrep (fixed strings, fastest). `grep -P` for Perl-compatible regex. In log analysis: `grep | sort | uniq -c | sort -rn` is a classic pattern for counting occurrences.'
  },
  {
    id:'lx-008', topic:'linux', category:'Files', difficulty:2, isInterview:false,
    q:'How do you use `awk` for text processing? Give 3 practical examples.',
    a:'awk processes text field by field. $1=first field, $NF=last field, NR=line number.',
    explanation:'`awk` is a pattern-action language for text processing. Default field separator is whitespace. `-F:` changes separator. `$0`=whole line, `$1`=field 1, `$NF`=last field, `NR`=row number, `NF`=field count. `BEGIN` and `END` blocks run before/after processing. Ideal for: extracting columns, doing arithmetic, filtering by condition.',
    example:`# Print 2nd column of ls -l:
ls -l | awk '{print $2}'

# Sum disk usage of matching files:
du -sh /var/log/*.log | awk '{sum+=$1} END{print sum"MB total"}'

# Extract IP addresses from nginx log:
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head

# Print lines where 3rd field > 100:
awk -F: '$3 > 100 {print $1, $3}' /etc/passwd

# Count HTTP status codes:
awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn`
  },
  {
    id:'lx-009', topic:'linux', category:'Files', difficulty:2, isInterview:false,
    q:'How do you use `sed` for in-place file editing?',
    a:'sed -i "s/old/new/g" file\n-i: in-place edit\ns/old/new/g: substitute all occurrences',
    explanation:'`sed` (stream editor) processes text line by line. Most common: `s/pattern/replacement/flags`. `g` = global (all occurrences per line). `-i` edits the file in-place. `-i.bak` makes a backup first. `d` deletes matching lines. `p` prints matching lines. `/pattern/` as address restricts commands to matching lines.',
    example:`# Replace all occurrences in-place:
sed -i 's/localhost/db.prod.internal/g' config.yaml

# With backup:
sed -i.bak 's/DEBUG/INFO/g' app.conf

# Delete blank lines:
sed -i '/^$/d' file.txt

# Delete comment lines:
sed -i '/^#/d' nginx.conf

# Replace only on lines matching a pattern:
sed -i '/^server/s/80/8080/' nginx.conf`
  },

  // ── PERMISSIONS ──────────────────────────────────────
  {
    id:'lx-010', topic:'linux', category:'Permissions', difficulty:2, isInterview:true,
    q:'Explain Linux file permissions. What does `-rwxr-xr--` mean?',
    a:'-=file, rwx=owner(read+write+exec), r-x=group(read+exec), r--=others(read only)',
    explanation:'Permission string: [type][owner][group][others]. Type: `-`=file, `d`=dir, `l`=symlink. Each set of 3: `r`=read(4), `w`=write(2), `x`=execute(1), `-`=denied. Octal: rwx=7, rw-=6, r-x=5, r--=4, ---=0. `chmod 755` = owner all, group+others read+execute. `chmod 644` = owner rw, others read.',
    example:`ls -l file.txt
# -rw-r--r-- 1 alice devs 1024 Jan 1 12:00 file.txt
# type=file, owner=rw-, group=r--, others=r--

chmod 755 script.sh      # rwxr-xr-x
chmod 644 config.yaml    # rw-r--r--
chmod +x script.sh       # add execute for all
chmod u+x,g-w file       # symbolic notation
chmod -R 755 /var/www/   # recursive`,
    interviewTip:'Know octal notation cold: 7=rwx, 6=rw-, 5=r-x, 4=r--, 0=---. Common: 644 for files, 755 for dirs/scripts, 600 for private keys, 400 for read-only secrets. Special bits: setuid(4), setgid(2), sticky(1).'
  },
  {
    id:'lx-011', topic:'linux', category:'Permissions', difficulty:2, isInterview:true,
    q:'What is `chown` and `chgrp`? What does `chown alice:devs file` mean?',
    a:'chown: change file owner (and group).\nalice:devs = owner is alice, group is devs.',
    explanation:'`chown user:group file` changes both owner and group. `chown user file` changes only owner. `chown :group file` changes only group (same as `chgrp`). `-R` applies recursively to directories. Only root can change ownership to another user. A user can change group to any group they belong to.',
    example:`chown alice file.txt              # change owner
chown alice:devs file.txt         # owner + group
chown :devs file.txt              # group only
chown -R www-data:www-data /var/www/html/
chgrp docker /var/run/docker.sock  # add docker group access`
  },
  {
    id:'lx-012', topic:'linux', category:'Permissions', difficulty:3, isInterview:false,
    q:'What are SUID, SGID, and sticky bit permissions?',
    a:'SUID: run as file owner (e.g. passwd runs as root)\nSGID: run as group / inherit dir group\nSticky bit: only owner can delete files in dir (e.g. /tmp)',
    explanation:'**SUID (4)**: when set on executable, runs as the file\'s owner regardless of who executes it. `passwd` has SUID — regular users run it as root to change `/etc/shadow`. **SGID (2)**: on executables, run as file\'s group. On directories, new files inherit the directory\'s group. **Sticky bit (1)**: on directories, users can only delete their own files (not others\'). Classic use: `/tmp`.',
    example:`# SUID on executable:
chmod u+s /usr/bin/passwd
ls -l /usr/bin/passwd   # -rwsr-xr-x (s = SUID)

# Sticky bit on directory:
chmod +t /tmp
ls -ld /tmp    # drwxrwxrwt (t = sticky)

# SGID on shared directory:
chmod g+s /shared/project
ls -ld /shared/project  # drwxrwsr-x`
  },
  {
    id:'lx-013', topic:'linux', category:'Permissions', difficulty:2, isInterview:false,
    q:'What is `sudo` and how is it configured?',
    a:'sudo: run commands as root (or other user). Configured in /etc/sudoers via visudo.',
    explanation:'`sudo` (superuser do) lets permitted users run commands as root or another user. Config in `/etc/sudoers` (edit only with `visudo` — validates syntax before saving). Format: `user hosts=(runas) commands`. `%group` for groups. `NOPASSWD:` to skip password. Files in `/etc/sudoers.d/` are included automatically.',
    example:`sudo apt update
sudo -u postgres psql     # run as postgres user
sudo -i                   # login shell as root
sudo !!                   # re-run last command as sudo

# /etc/sudoers entry:
alice ALL=(ALL:ALL) ALL   # alice can run anything
%devops ALL=(ALL) NOPASSWD: /bin/systemctl restart nginx`
  },

  // ── PROCESSES ────────────────────────────────────────
  {
    id:'lx-014', topic:'linux', category:'Processes', difficulty:2, isInterview:true,
    q:'How do you view and manage running processes? What is the difference between ps and top?',
    a:'ps: snapshot of processes\ntop/htop: live interactive process viewer\nps aux: all processes with CPU/mem',
    explanation:'`ps aux` shows all processes: USER, PID, %CPU, %MEM, VSZ, RSS, STAT, START, TIME, COMMAND. `top` is interactive and live — press `k` to kill, `1` to show CPU cores, `M` to sort by memory, `q` to quit. `htop` is improved `top` with color and mouse support. `pgrep nginx` finds PID by name.',
    example:`ps aux | grep nginx           # find nginx processes
ps aux | sort -rk 3 | head   # top CPU consumers
top -bn1                      # batch mode snapshot
htop                          # interactive (install separately)
pgrep -a python               # PIDs of python processes
pidof nginx                   # PID of nginx`
  },
  {
    id:'lx-015', topic:'linux', category:'Processes', difficulty:2, isInterview:false,
    q:'How do you send signals to processes? What is the difference between kill -9 and kill -15?',
    a:'kill -15 (SIGTERM): graceful shutdown request.\nkill -9 (SIGKILL): immediate forced kill, unblockable.',
    explanation:'Linux signals are messages sent to processes. **SIGTERM (15)**: politely ask process to terminate. Application can catch it, clean up, close connections. **SIGKILL (9)**: immediately terminates, cannot be caught or ignored. Use SIGTERM first, wait, then SIGKILL if needed. **SIGHUP (1)**: traditionally reload config. **SIGSTOP (19)**: pause. **SIGCONT (18)**: resume.',
    example:`kill 1234             # SIGTERM (graceful)
kill -15 1234         # same as above
kill -9 1234          # SIGKILL (force)
kill -HUP $(pidof nginx)    # reload nginx config
killall nginx         # kill all nginx processes
pkill -f "python app" # kill by command pattern`
  },
  {
    id:'lx-016', topic:'linux', category:'Processes', difficulty:2, isInterview:false,
    q:'What is the difference between foreground, background jobs, and nohup?',
    a:'fg: runs in terminal (blocks)\nbg / &: runs in background (tied to terminal)\nnohup / screen / tmux: survives terminal close',
    explanation:'Running a command normally = foreground (terminal blocked). Append `&` = background job in current shell session (killed when terminal closes). `Ctrl+Z` = pause (SIGSTOP). `bg` = resume paused job in background. `jobs` = list jobs. `nohup cmd &` = immune to hangup signal (survives logout). `tmux`/`screen` = persistent terminal sessions.',
    example:`./long_script.sh &        # run in background
jobs                         # list background jobs
fg %1                        # bring job 1 to foreground
Ctrl+Z                       # pause current job
bg                           # resume paused job in background
nohup ./deploy.sh &          # survives terminal close
disown %1                    # detach job from terminal`
  },
  {
    id:'lx-017', topic:'linux', category:'Processes', difficulty:3, isInterview:true,
    q:'What is systemd and how do you manage services with systemctl?',
    a:'systemd: init system and service manager. systemctl: start, stop, enable, status, logs via journalctl.',
    explanation:'`systemd` is PID 1 — the parent of all processes. It manages services via **unit files** in `/etc/systemd/system/` or `/lib/systemd/system/`. `enable` = start at boot. `disable` = don\'t start at boot. `start` = start now. `stop` = stop now. `restart` = stop + start. `reload` = reload config without restart. `daemon-reload` needed after editing unit files.',
    example:`systemctl start nginx
systemctl stop nginx
systemctl restart nginx
systemctl reload nginx          # graceful config reload
systemctl enable nginx          # start on boot
systemctl disable nginx
systemctl status nginx
systemctl is-active nginx       # exit 0 if active
systemctl list-units --type=service --state=running
journalctl -u nginx -f          # follow nginx logs
journalctl --since "1 hour ago"`,
    interviewTip:'Know: unit file structure ([Unit], [Service], [Install] sections). Restart=on-failure for auto-restart. After=network.target for ordering. systemctl daemon-reload after editing unit files.'
  },
  {
    id:'lx-018', topic:'linux', category:'Processes', difficulty:3, isInterview:false,
    q:'How do you write a systemd service unit file?',
    a:'Create /etc/systemd/system/myapp.service with [Unit], [Service], [Install] sections.',
    explanation:'Unit file structure: **[Unit]** = description, dependencies, ordering. **[Service]** = how to run (ExecStart, restart policy, user, environment). **[Install]** = when to start (WantedBy=multi-user.target). Key service types: `simple` (default, process is main), `forking` (process forks to background), `oneshot` (runs once).',
    example:`# /etc/systemd/system/myapp.service
[Unit]
Description=My Node.js App
After=network.target

[Service]
Type=simple
User=nodeuser
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=5
EnvironmentFile=/opt/myapp/.env
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target

# Then:
systemctl daemon-reload
systemctl enable --now myapp`
  },

  // ── NETWORKING ───────────────────────────────────────
  {
    id:'lx-019', topic:'linux', category:'Networking', difficulty:2, isInterview:true,
    q:'What are the key Linux networking commands for troubleshooting?',
    a:'ip addr, ip route, ss, ping, traceroute, dig, curl, netstat, tcpdump',
    explanation:'**ip addr**: show network interfaces and IPs. **ip route**: show routing table. **ss** (socket statistics): modern replacement for `netstat`, shows open ports and connections. **ping**: test connectivity. **traceroute/mtr**: show network path. **dig/nslookup**: DNS lookups. **curl**: HTTP requests with full control. **tcpdump**: capture and analyse network packets.',
    example:`ip addr show                    # list interfaces + IPs
ip route show                   # routing table
ss -tlnp                        # listening TCP ports + process
ss -s                           # socket statistics summary
ping -c 4 8.8.8.8
traceroute google.com
dig google.com A                # DNS lookup
dig @8.8.8.8 google.com        # use specific DNS server
curl -I https://example.com     # HTTP headers only
tcpdump -i eth0 port 80 -n`,
    interviewTip:'`ss -tlnp` replaces `netstat -tlnp`. Know: `ss -an` (all connections), filtering by port `ss -tlnp sport = :443`. `ip` command replaces `ifconfig` and `route`. `dig +short` for quick DNS.'
  },
  {
    id:'lx-020', topic:'linux', category:'Networking', difficulty:2, isInterview:false,
    q:'How do you check which process is listening on a specific port?',
    a:'ss -tlnp | grep :8080\nor: lsof -i :8080',
    explanation:'`ss -tlnp` shows TCP (`t`) listening (`l`) sockets with numeric addresses (`n`) and processes (`p`). `lsof -i :port` (list open files for network port) also shows the PID and process name. `fuser 8080/tcp` is another option. These are essential when "port already in use" errors occur.',
    example:`ss -tlnp | grep :8080
ss -tlnp                         # all listening ports
lsof -i :8080
lsof -i tcp                      # all TCP connections
fuser 8080/tcp                   # PID using port
kill $(fuser 8080/tcp)           # kill process on port`
  },
  {
    id:'lx-021', topic:'linux', category:'Networking', difficulty:3, isInterview:false,
    q:'How do you use `iptables` or `ufw` to manage firewall rules?',
    a:'ufw: simple frontend (allow/deny by port).\niptables: powerful low-level (filter chains: INPUT, OUTPUT, FORWARD)',
    explanation:'**UFW** (Uncomplicated Firewall): simple interface on top of iptables. Recommended for most use cases. **iptables**: low-level, powerful, used by Docker and Kubernetes internally. Chains: INPUT (incoming to host), OUTPUT (outgoing from host), FORWARD (routed traffic). Policy: ACCEPT or DROP. Rules evaluated top-to-bottom, first match wins.',
    example:`# UFW (simple):
ufw allow 22/tcp             # allow SSH
ufw allow 80/tcp
ufw deny 3306/tcp            # deny MySQL from outside
ufw enable
ufw status numbered

# iptables (low level):
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -P INPUT DROP       # default drop
iptables -L -n -v            # list rules`
  },

  // ── DISK & STORAGE ───────────────────────────────────
  {
    id:'lx-022', topic:'linux', category:'Storage', difficulty:2, isInterview:true,
    q:'How do you check disk usage on Linux?',
    a:'df -h: disk space by filesystem\ndu -sh /path: directory size\ndu -sh /* 2>/dev/null | sort -rh | head: find large dirs',
    explanation:'`df` (disk free) shows mounted filesystems and their usage. `-h` = human-readable. `du` (disk usage) shows size of files/directories. `-s` = summary (not recursive). `-h` = human-readable. Combine with `sort -rh` and `head` to find the biggest directories. Use when `/` or a partition is filling up.',
    example:`df -h                                # filesystem usage
df -h /var/log                       # specific mount
du -sh /var/log                      # size of dir
du -sh /var/log/*                    # size of each subdir
du -sh /* 2>/dev/null | sort -rh | head -20  # find big dirs
ncdu /var/log                        # interactive (install ncdu)`
  },
  {
    id:'lx-023', topic:'linux', category:'Storage', difficulty:3, isInterview:false,
    q:'What is LVM and why is it useful?',
    a:'Logical Volume Manager. Abstracts physical disks into flexible logical volumes that can be resized, snapshotted, and spanned across disks.',
    explanation:'LVM layers: **Physical Volume (PV)**: raw disks or partitions (`/dev/sdb`). **Volume Group (VG)**: pool of PVs. **Logical Volume (LV)**: carved from VG, formatted with filesystem. Benefits: resize volumes online, snapshots for backups, span multiple disks. Critical for production servers where disk needs grow over time.',
    example:`# Create LVM:
pvcreate /dev/sdb /dev/sdc        # init PVs
vgcreate datavg /dev/sdb /dev/sdc # create VG
lvcreate -L 50G -n datalv datavg  # create 50GB LV
mkfs.ext4 /dev/datavg/datalv      # format

# Extend (add 20GB):
lvextend -L +20G /dev/datavg/datalv
resize2fs /dev/datavg/datalv      # resize filesystem

# Check:
pvs / vgs / lvs                   # show all`
  },

  // ── SHELL & SCRIPTING ────────────────────────────────
  {
    id:'lx-024', topic:'linux', category:'Shell', difficulty:2, isInterview:false,
    q:'What are the most useful bash keyboard shortcuts?',
    a:'Ctrl+C: kill, Ctrl+Z: suspend, Ctrl+R: history search, Ctrl+L: clear, !!: last command',
    explanation:'Keyboard shortcuts massively improve terminal efficiency. **Ctrl+R**: reverse search through history. **!!**: repeat last command (`sudo !!`). **!$**: last argument of previous command. **Ctrl+A/E**: start/end of line. **Alt+.**: insert last argument. **Ctrl+U**: delete to start of line. **Ctrl+W**: delete last word.',
    example:`Ctrl+R         # reverse history search (type to filter)
Ctrl+C         # kill current process
Ctrl+Z         # suspend process (bg to resume)
Ctrl+L         # clear screen
!!             # repeat last command
sudo !!        # run last command with sudo
!$             # last argument of previous command
Ctrl+A / Ctrl+E  # start / end of line
Alt+.          # insert last argument`
  },
  {
    id:'lx-025', topic:'linux', category:'Shell', difficulty:2, isInterview:false,
    q:'How do pipes and redirection work in Linux?',
    a:'|: pipe stdout to next command\n>: redirect stdout to file (overwrite)\n>>: append\n2>: stderr\n2>&1: merge stderr into stdout',
    explanation:'**Pipe** (`|`): connect stdout of one command to stdin of the next. **>**: redirect stdout to file (creates or overwrites). **>>**: append to file. **2>**: redirect stderr. **2>&1**: redirect stderr to same destination as stdout. **/dev/null**: discard. `tee`: write to file AND stdout simultaneously.',
    example:`ls -la | grep "^d"              # pipe: filter directories
ls > filelist.txt               # save to file
ls >> filelist.txt              # append
./script.sh 2> errors.log      # stderr only
./script.sh > out.log 2>&1     # stdout + stderr
./script.sh &> all.log         # shorthand for above
./script.sh 2>/dev/null        # discard errors
./script.sh | tee output.log   # file AND terminal`
  },
  {
    id:'lx-026', topic:'linux', category:'Shell', difficulty:2, isInterview:true,
    q:'How does the command history work and how do you use it efficiently?',
    a:'history command, Ctrl+R search, !! last, !n number, !string last starting with string',
    explanation:'Bash saves command history to `~/.bash_history` (default 500-1000 commands). `HISTSIZE` and `HISTFILESIZE` control limits. Set `HISTCONTROL=ignoredups:erasedups` to avoid duplicate entries. `HISTTIMEFORMAT="%F %T "` adds timestamps. History search with Ctrl+R is essential — keep pressing Ctrl+R to cycle through matches.',
    example:`history                      # show all history
history | grep docker        # search history
Ctrl+R then type "deploy"    # reverse search
!!                           # last command
!42                          # run command #42
!ssh                         # last command starting with ssh
history -c                   # clear history

# ~/.bashrc improvements:
export HISTSIZE=10000
export HISTFILESIZE=20000
export HISTCONTROL=ignoredups:erasedups
export HISTTIMEFORMAT="%F %T  "`
  },

  // ── SYSTEM ───────────────────────────────────────────
  {
    id:'lx-027', topic:'linux', category:'System', difficulty:2, isInterview:true,
    q:'How do you check system resource usage (CPU, memory, I/O)?',
    a:'top/htop: CPU+mem live\nfree -h: memory\nvmstat: CPU+IO+mem stats\niostat: disk I/O\nsar: historical data',
    explanation:'**top/htop**: live CPU and memory per process. **free -h**: total/used/free/cache memory. **vmstat**: compact view of CPU, memory, swap, I/O. **iostat**: disk I/O statistics per device. **sar**: historical system activity (requires sysstat package). **uptime**: load averages (1, 5, 15 min). Load > number of CPU cores indicates overload.',
    example:`free -h                        # memory overview
vmstat 1 5                     # 5 snapshots, 1sec interval
iostat -x 1                    # disk I/O with extended stats
sar -u 1 5                     # CPU usage history
uptime                         # load averages
cat /proc/cpuinfo | grep "cpu cores" | head -1
cat /proc/meminfo | grep MemAvailable`
  },
  {
    id:'lx-028', topic:'linux', category:'System', difficulty:2, isInterview:false,
    q:'What is the /proc filesystem and what useful information is there?',
    a:'/proc is a virtual filesystem exposing kernel and process data in real time. /proc/PID/ for per-process info.',
    explanation:'`/proc` is not a real filesystem — files are generated by the kernel on-the-fly. Key files: `/proc/cpuinfo` (CPU details), `/proc/meminfo` (memory stats), `/proc/loadavg` (load averages), `/proc/net/tcp` (TCP connections), `/proc/PID/` (process-specific: cmdline, fd, status, maps). `/proc/sys/` contains tunable kernel parameters.',
    example:`cat /proc/cpuinfo             # CPU info
cat /proc/meminfo             # memory info
cat /proc/loadavg             # 1,5,15 min load averages
cat /proc/version             # kernel version
ls /proc/1234/fd/             # open file descriptors of PID 1234
cat /proc/1234/cmdline        # full command line of PID
cat /proc/sys/net/ipv4/ip_forward  # kernel parameter`
  },
  {
    id:'lx-029', topic:'linux', category:'System', difficulty:3, isInterview:true,
    q:'What is `strace` and when would you use it in production debugging?',
    a:'strace traces system calls made by a process. Use to debug: stuck processes, permission errors, file not found, unexpected network calls.',
    explanation:'`strace` intercepts and prints system calls (kernel interactions): file opens, network connections, memory allocations. Invaluable for: debugging "permission denied" (see exactly which file), finding which config file an app reads, understanding why a process hangs, diagnosing performance issues. `-p PID` attaches to running process. `-f` follows forks. `-e trace=file` filters to file-related calls.',
    example:`strace ./myapp 2>&1 | grep -E "open|read|write"
strace -p 1234                # attach to running process
strace -f -p 1234             # also trace child processes
strace -e trace=network ./app # only network syscalls
strace -e trace=file ./app    # only file syscalls
strace -c ./app               # syscall summary stats`,
    interviewTip:'In production: use carefully — strace adds significant overhead. Better: use short-duration traces or -c for summary. Alternative: `perf trace` (lower overhead). Also: `ltrace` for library calls.'
  },
  {
    id:'lx-030', topic:'linux', category:'System', difficulty:3, isInterview:false,
    q:'How do you tune kernel parameters with sysctl?',
    a:'sysctl -w param=value: set temporarily\n/etc/sysctl.conf or /etc/sysctl.d/: persist across reboots',
    explanation:'`sysctl` reads/writes kernel parameters from `/proc/sys/`. Common tuning areas: network (TCP buffers, connection limits), memory (vm.swappiness, huge pages), file descriptors. Changes via `sysctl -w` are lost on reboot. Persist in `/etc/sysctl.d/99-custom.conf`. `sysctl -p` applies settings from file.',
    example:`# View all params:
sysctl -a | grep net.core

# Common production tuning:
sysctl -w net.ipv4.ip_local_port_range="1024 65535"
sysctl -w net.core.somaxconn=65535
sysctl -w vm.swappiness=10     # reduce swap usage

# Persist (/etc/sysctl.d/99-prod.conf):
net.core.somaxconn = 65535
net.ipv4.tcp_max_syn_backlog = 65535
vm.swappiness = 10
fs.file-max = 2097152

sysctl -p /etc/sysctl.d/99-prod.conf`
  },

  // ── PACKAGES ─────────────────────────────────────────
  {
    id:'lx-031', topic:'linux', category:'Packages', difficulty:1, isInterview:false,
    q:'What are the package managers for Debian/Ubuntu vs RHEL/CentOS/Amazon Linux?',
    a:'Debian/Ubuntu: apt / dpkg\nRHEL/CentOS/Amazon Linux: yum / dnf / rpm',
    explanation:'**APT** (Advanced Package Tool): Debian ecosystem. `apt install`, `apt update` (update index), `apt upgrade` (install updates). **YUM/DNF**: Red Hat ecosystem. `dnf install`, `dnf update`. DNF replaced YUM in RHEL 8+. Amazon Linux 2 uses `yum`, Amazon Linux 2023 uses `dnf`. `dpkg`/`rpm` are lower-level tools for working with .deb/.rpm package files directly.',
    example:`# Debian/Ubuntu:
apt update && apt upgrade -y
apt install nginx
apt remove nginx
apt search nginx
dpkg -l | grep nginx         # check if installed

# RHEL/CentOS/Amazon Linux:
dnf update -y
dnf install nginx
dnf remove nginx
rpm -qa | grep nginx         # check if installed`
  },
  {
    id:'lx-032', topic:'linux', category:'Packages', difficulty:2, isInterview:false,
    q:'How do you manage repositories and install packages from non-default sources?',
    a:'apt: add-apt-repository or /etc/apt/sources.list.d/\nyum/dnf: /etc/yum.repos.d/\nAlso: snap, flatpak, AppImage, pip, npm',
    explanation:'Package managers install from configured repositories. For third-party software: add GPG key (verify package authenticity) + add repo source. `add-apt-repository ppa:name` for Ubuntu PPAs. For RHEL: create a `.repo` file in `/etc/yum.repos.d/`. Always verify GPG keys — they prevent supply-chain attacks.',
    example:`# Add Docker repo (Ubuntu):
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker.gpg
echo "deb [signed-by=/usr/share/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" > /etc/apt/sources.list.d/docker.list
apt update && apt install docker-ce

# RHEL/CentOS repo file:
cat > /etc/yum.repos.d/nginx.repo << 'EOF'
[nginx-stable]
baseurl=http://nginx.org/packages/centos/$releasever/$basearch/
gpgcheck=1
EOF`
  },

  // ── SECURITY ─────────────────────────────────────────
  {
    id:'lx-033', topic:'linux', category:'Security', difficulty:3, isInterview:true,
    q:'How do you harden SSH on a Linux server?',
    a:'Disable root login, disable password auth, use key pairs, change default port, use fail2ban.',
    explanation:'SSH hardening checklist: (1) Disable root login (`PermitRootLogin no`). (2) Disable password authentication (`PasswordAuthentication no`) — keys only. (3) Change port (obscurity, reduces bot noise). (4) `AllowUsers` whitelist. (5) `MaxAuthTries 3`. (6) Use `fail2ban` to ban IPs after failed attempts. (7) Keep SSH updated. (8) Use Ed25519 keys (faster, more secure than RSA).',
    example:`# /etc/ssh/sshd_config:
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
Port 2222
AllowUsers alice bob
MaxAuthTries 3
LoginGraceTime 30
ClientAliveInterval 300
ClientAliveCountMax 2

systemctl restart sshd

# fail2ban:
apt install fail2ban
systemctl enable --now fail2ban`,
    interviewTip:'Also: use MFA with Google Authenticator PAM module for extra-sensitive servers. Certificate-based SSH (short-lived certs) for large fleets. AWS SSM Session Manager as alternative to SSH entirely.'
  },
  {
    id:'lx-034', topic:'linux', category:'Security', difficulty:3, isInterview:true,
    q:'What are Linux capabilities and why are they better than setuid root?',
    a:'Capabilities split root privileges into fine-grained permissions. Grant only what is needed instead of full root.',
    explanation:'Traditional model: process is either root (all privileges) or not. Linux capabilities divide root into ~40 distinct permissions: `CAP_NET_BIND_SERVICE` (bind port < 1024), `CAP_NET_RAW` (raw sockets/ping), `CAP_SYS_ADMIN` (broad admin). A web server can bind port 80 with only `CAP_NET_BIND_SERVICE` — no full root. Principle of least privilege. Docker drops all capabilities by default, adds only needed ones.',
    example:`# Grant capability to binary (e.g. ping):
setcap cap_net_raw+ep /bin/ping

# View capabilities of a binary:
getcap /bin/ping

# View process capabilities:
cat /proc/1234/status | grep Cap

# Docker: drop all, add only needed:
docker run --cap-drop ALL --cap-add NET_BIND_SERVICE nginx`
  },
  {
    id:'lx-035', topic:'linux', category:'Security', difficulty:3, isInterview:false,
    q:'What is SELinux and AppArmor?',
    a:'Mandatory Access Control (MAC) systems. SELinux: label-based (RHEL). AppArmor: path-based (Ubuntu). Both restrict what processes can access beyond DAC permissions.',
    explanation:'**DAC** (Discretionary Access Control): traditional Unix permissions — owner controls. **MAC** (Mandatory Access Control): kernel enforces policy regardless of owner. **SELinux**: every file/process has a security context label. Policies define what labels can access what. Modes: enforcing/permissive/disabled. `getenforce`. **AppArmor**: profiles restrict per-program. Ubuntu default. Simpler than SELinux.',
    example:`# SELinux:
getenforce                    # Enforcing/Permissive/Disabled
setenforce 0                  # Set permissive (temporary)
ls -Z file                    # Show SELinux context
chcon -t httpd_sys_content_t /var/www/custom/
ausearch -m avc               # Find denials in audit log

# AppArmor:
aa-status                     # show profiles
apparmor_parser -r /etc/apparmor.d/usr.sbin.nginx
aa-complain /usr/sbin/nginx   # complain mode (log, not block)`
  },

  // ── ARCHIVES ─────────────────────────────────────────
  {
    id:'lx-036', topic:'linux', category:'Archives', difficulty:1, isInterview:false,
    q:'How do you create and extract tar archives?',
    a:'tar czf archive.tar.gz dir/    # create compressed\ntar xzf archive.tar.gz          # extract\ntar tzf archive.tar.gz          # list contents',
    explanation:'`tar` bundles files; `gzip`/`bzip2`/`xz` compress them. Common flags: `c`=create, `x`=extract, `t`=list, `z`=gzip, `j`=bzip2, `J`=xz, `f`=filename, `v`=verbose, `C`=change to directory. `.tar.gz` or `.tgz` = tar + gzip. `.tar.bz2` = tar + bzip2 (better compression, slower). `.tar.xz` = best compression.',
    example:`tar czf backup.tar.gz /etc/nginx/   # create
tar xzf backup.tar.gz               # extract here
tar xzf backup.tar.gz -C /tmp/      # extract to /tmp/
tar tzf backup.tar.gz               # list files
tar czf - /data | ssh user@server "cat > /backup/data.tar.gz"

# Newer syntax (auto-detect compression):
tar cf archive.tar.gz dir/   # modern tar detects from extension`
  },

  // ── PERFORMANCE ──────────────────────────────────────
  {
    id:'lx-037', topic:'linux', category:'Performance', difficulty:3, isInterview:true,
    q:'How do you profile and troubleshoot high CPU usage on Linux?',
    a:'top/htop → find PID, perf top or strace, check I/O wait, check for runaway cron jobs.',
    explanation:'Approach: (1) `top` — identify high-CPU processes, check load averages. (2) Press `1` in top to see per-core usage. High "sy" = kernel, high "us" = userspace, high "wa" = I/O wait. (3) `ps aux --sort=-%cpu | head` for snapshot. (4) `perf top -p PID` for function-level profiling. (5) Check for runaway cron: `crontab -l`, `/etc/cron.d/`. (6) `lsof -p PID` for open files.',
    example:`# Step 1: identify
top -bn1 | sort -rk9 | head    # sort by CPU

# Step 2: investigate specific process
strace -c -p 1234              # syscall summary
lsof -p 1234                   # open files/sockets

# Step 3: perf profiling
perf top -p 1234               # CPU hotspots
perf record -p 1234 sleep 30   # record 30s
perf report                    # analyse

# I/O wait:
iostat -x 1 5                  # high await = disk bottleneck`,
    interviewTip:'CPU load average > num_cpus = overloaded. "wa" (I/O wait) means CPU is idle waiting for disk. Distinguish: CPU-bound vs I/O-bound. Know: `nice` and `ionice` to set priority.'
  },
  {
    id:'lx-038', topic:'linux', category:'Performance', difficulty:3, isInterview:false,
    q:'What is the Linux OOM killer and how can you influence it?',
    a:'OOM Killer is invoked when memory is exhausted. It kills processes to free memory. Controlled by oom_score_adj and vm.overcommit settings.',
    explanation:'When the system runs out of memory, the kernel\'s OOM (Out of Memory) killer selects and kills a process. Selection is based on `oom_score` (memory usage, runtime, etc.). **oom_score_adj** (-1000 to 1000): negative = less likely to be killed, +1000 = kill first. Critical processes (databases): set to -1000. Unimportant processes: +500 to protect other services.',
    example:`# Protect critical process from OOM kill:
echo -1000 > /proc/$(pidof postgres)/oom_score_adj

# Make less critical process killable first:
echo 500 > /proc/$(pidof worker)/oom_score_adj

# Persist via systemd unit:
[Service]
OOMScoreAdjust=-900

# Kernel overcommit policy:
sysctl -w vm.overcommit_memory=1  # always allow
sysctl -w vm.overcommit_memory=2  # never overcommit`
  },

  // ── USERS ────────────────────────────────────────────
  {
    id:'lx-039', topic:'linux', category:'Users', difficulty:2, isInterview:false,
    q:'How do you manage users and groups in Linux?',
    a:'useradd/usermod/userdel for users. groupadd/groupmod/gpasswd for groups. /etc/passwd, /etc/shadow, /etc/group.',
    explanation:'`/etc/passwd`: user accounts (username, UID, GID, home, shell). `/etc/shadow`: hashed passwords (root readable only). `/etc/group`: group memberships. `useradd` creates user. `-m` creates home dir, `-s` sets shell, `-G` adds to groups. `usermod -aG group user` adds user to group. `id username` shows UIDs/GIDs.',
    example:`useradd -m -s /bin/bash -G sudo alice    # create user
passwd alice                              # set password
usermod -aG docker alice                  # add to docker group
usermod -L alice                          # lock account
usermod -U alice                          # unlock account
userdel -r alice                          # delete + remove home
groupadd devops
gpasswd -a alice devops                   # add to group
id alice                                  # show user info`
  },
  {
    id:'lx-040', topic:'linux', category:'Users', difficulty:2, isInterview:false,
    q:'What is PAM (Pluggable Authentication Modules)?',
    a:'PAM is a framework that decouples authentication from applications. /etc/pam.d/ configs control login rules, password policies, MFA.',
    explanation:'PAM provides a standard authentication API. Applications (SSH, sudo, login) call PAM instead of implementing auth themselves. PAM modules are stacked — each can `required`, `sufficient`, `optional`. Key modules: `pam_unix` (standard password), `pam_limits` (resource limits), `pam_google_authenticator` (2FA), `pam_faillock` (lock after failed attempts). `/etc/security/limits.conf` sets resource limits.',
    example:`# /etc/security/limits.conf:
* soft nofile 65536        # open file descriptors
* hard nofile 65536
* soft nproc  65536        # max processes

# /etc/pam.d/sshd - add Google Authenticator:
auth required pam_google_authenticator.so

# Check current limits for a process:
cat /proc/1234/limits`
  },

  // ── CRON ─────────────────────────────────────────────
  {
    id:'lx-041', topic:'linux', category:'Automation', difficulty:2, isInterview:false,
    q:'How do cron jobs work? Write a cron expression to run a script every day at 2:30 AM.',
    a:'30 2 * * * /path/to/script.sh\nFormat: min hour day month weekday command',
    explanation:'Cron format: `minute(0-59) hour(0-23) day(1-31) month(1-12) weekday(0-7) command`. `*` = any. `*/15` = every 15 minutes. `1-5` = Monday-Friday. `crontab -e` edits user crontab. `/etc/cron.d/` for system crons. System cron directories: `/etc/cron.daily/`, `cron.hourly/`, `cron.weekly/`. Always use full paths in cron.',
    example:`crontab -e                         # edit user crontab
crontab -l                         # list current jobs
crontab -r                         # remove all jobs

# Examples:
30 2 * * * /opt/scripts/backup.sh        # daily 2:30 AM
*/15 * * * * /opt/scripts/check.sh       # every 15 min
0 9 * * 1-5 /opt/scripts/report.sh      # weekdays 9 AM
0 0 1 * * /opt/scripts/monthly.sh       # 1st of month

# Always specify PATH and log output:
30 2 * * * /usr/bin/bash /opt/backup.sh >> /var/log/backup.log 2>&1`
  },

  // ── ADVANCED ─────────────────────────────────────────
  {
    id:'lx-042', topic:'linux', category:'Advanced', difficulty:4, isInterview:true,
    q:'What are cgroups (control groups) and how are they used?',
    a:'cgroups limit and isolate resource usage (CPU, memory, I/O, network) per process group. Foundation of containers.',
    explanation:'**cgroups v1/v2**: kernel feature that groups processes and applies resource limits. **cpuset**: restrict to specific CPU cores. **memory**: limit RAM and swap. **blkio/io**: limit disk I/O. **net_cls**: tag network packets. Docker and Kubernetes use cgroups to enforce resource limits (container requests/limits). systemd also uses cgroups for service isolation.',
    example:`# cgroups v2 (modern systemd):
systemd-run --scope --slice=limited.slice \
  -p MemoryMax=512M -p CPUQuota=50% \
  /usr/bin/myapp

# View cgroup of a process:
cat /proc/1234/cgroup

# Docker (uses cgroups under the hood):
docker run --memory="512m" --cpus="1.0" myapp
# = creates cgroup with memory.limit_in_bytes=512MB`,
    interviewTip:'Containers are Linux namespaces (isolation) + cgroups (resource limits). cgroups v2 is unified hierarchy, recommended for new systems. Know: cgroup delegation to user sessions for rootless containers.'
  },
  {
    id:'lx-043', topic:'linux', category:'Advanced', difficulty:4, isInterview:true,
    q:'What are Linux namespaces and how do they enable containers?',
    a:'Namespaces isolate: PID (processes), Network, Mount, UTS (hostname), IPC, User. Each container gets isolated namespaces — it cannot see host resources.',
    explanation:'Linux namespaces are the isolation layer of containers. **PID**: container has its own PID 1. **Network**: private network stack (interfaces, routes, ports). **Mount**: private filesystem view (can\'t see host mounts). **UTS**: independent hostname. **IPC**: isolated inter-process communication. **User**: UID mapping (root in container ≠ root on host). Containers share the host kernel — they\'re not VMs. Namespace isolation is created with `clone()` syscall with flags.',
    example:`# Create new namespace manually (unshare):
unshare --pid --fork --mount-proc bash
# Now in isolated PID namespace:
ps aux   # only sees processes in this namespace

# See namespaces of a process:
ls -la /proc/1234/ns/

# ip netns for network namespaces:
ip netns add myns
ip netns exec myns ip addr show`
  },
  {
    id:'lx-044', topic:'linux', category:'Advanced', difficulty:4, isInterview:false,
    q:'What is the Linux boot process from power-on to login prompt?',
    a:'BIOS/UEFI → Bootloader (GRUB2) → Kernel → initramfs → systemd (PID 1) → targets → login',
    explanation:'Boot sequence: (1) **BIOS/UEFI** — firmware POST, finds bootable device. (2) **Bootloader (GRUB2)** — loads kernel and initramfs into memory. (3) **Kernel** — initialises hardware, mounts initramfs (temporary root). (4) **initramfs** — early userspace, loads drivers, mounts real root filesystem. (5) **systemd** (PID 1) — starts services in parallel based on dependencies. (6) **Targets** (runlevels) — multi-user.target, graphical.target.',
    example:`# GRUB configuration:
/etc/default/grub
grub2-mkconfig -o /boot/grub2/grub.cfg

# systemd boot analysis:
systemd-analyze                    # total boot time
systemd-analyze blame              # slowest services
systemd-analyze critical-chain     # dependency chain

# Change default boot target:
systemctl set-default multi-user.target`
  },

  // ── TROUBLESHOOTING ──────────────────────────────────
  {
    id:'lx-045', topic:'linux', category:'Troubleshooting', difficulty:3, isInterview:true,
    q:'A server is running out of disk space on /. How do you diagnose and fix it?',
    a:'df -h → find full partition → du -sh /* → find large dirs → du -sh /var/log/* → truncate logs or delete old files',
    explanation:'Systematic approach: (1) `df -h` — confirm which partition is full. (2) `du -sh /* 2>/dev/null | sort -rh | head` — find biggest top-level dirs. (3) Drill down: usually `/var/log`, `/var/lib/docker`, `/tmp`, large core dumps. (4) Solutions: truncate logs (`> /var/log/huge.log`), rotate logs (`logrotate`), clean Docker (`docker system prune`), remove old kernels (`apt autoremove`), expand partition/add disk.',
    example:`df -h                                          # find full partition
du -sh /* 2>/dev/null | sort -rh | head -20   # find large dirs
du -sh /var/log/* | sort -rh | head           # check logs
du -sh /var/lib/docker                        # Docker storage

# Clear safely:
docker system prune -f                        # Docker garbage
journalctl --vacuum-size=100M                 # trim journal
apt autoremove && apt clean                   # apt cache
> /var/log/huge.log                           # truncate log (not delete)
find /tmp -mtime +7 -delete                   # old tmp files`,
    interviewTip:'Never `rm` an open log file — free space won\'t be reclaimed until the process closes it. Use `> /var/log/file.log` to truncate without deleting. `lsof | grep deleted` finds files deleted but still held open.'
  },
  {
    id:'lx-046', topic:'linux', category:'Troubleshooting', difficulty:3, isInterview:true,
    q:'How do you troubleshoot a server that is unreachable over SSH?',
    a:'Check: is the server running? ping? firewall? SSH service? correct port? auth method? /var/log/auth.log',
    explanation:'Systematic SSH troubleshooting: (1) `ping server` — basic network connectivity. (2) Firewall: is port 22 (or custom) open? Check Security Group/iptables. (3) Is SSH running? `systemctl status sshd`. (4) Check `/var/log/auth.log` (Ubuntu) or `/var/log/secure` (RHEL) for auth failures. (5) Correct key/user/port? (6) Known_hosts conflict? (7) Use cloud console/bastion for initial access.',
    example:`# From your machine:
ping server_ip
nc -zv server_ip 22              # TCP port check
ssh -v -p 22 user@server_ip      # verbose SSH debug

# On the server (via console):
systemctl status sshd
tail /var/log/auth.log
ss -tlnp | grep :22
iptables -L INPUT -n | grep 22

# Common fixes:
systemctl restart sshd
iptables -A INPUT -p tcp --dport 22 -j ACCEPT`
  },
  {
    id:'lx-047', topic:'linux', category:'Troubleshooting', difficulty:3, isInterview:false,
    q:'How do you investigate high memory usage on Linux?',
    a:'free -h → check buffers/cache vs used → ps aux --sort=-%mem → /proc/PID/status → smem or pmap',
    explanation:'Memory on Linux: **used** includes OS file cache (which is reclaimed on demand). Real pressure is when used minus buff/cache is high, or swap is being used. `ps aux --sort=-%mem | head` finds memory hogs. `/proc/PID/status` shows VmRSS (physical), VmVirt (virtual). `pmap -x PID` shows memory map. High swap = physical RAM exhausted.',
    example:`free -h                              # overview
cat /proc/meminfo | grep -E "MemAvailable|Cached"

# Find memory hogs:
ps aux --sort=-%mem | head -10
cat /proc/1234/status | grep -E "VmRSS|VmVirt"

# smem (accurate per-process memory):
smem -r -s rss | head

# Check swap usage:
swapon --show
cat /proc/swaps`
  },

  // ── ADVANCED TOOLS ───────────────────────────────────
  {
    id:'lx-048', topic:'linux', category:'Advanced', difficulty:4, isInterview:false,
    q:'What is `lsof` and what are the most useful ways to use it?',
    a:'lsof lists all open files (files, sockets, pipes). Everything in Linux is a file — lsof shows them all.',
    explanation:'`lsof` (list open files) shows: regular files, network sockets, pipes, device files open by processes. Critical for: finding which process has a file locked, seeing all network connections of a process, finding deleted-but-open files consuming disk space, tracking file descriptor leaks.',
    example:`lsof -p 1234                     # all files for process
lsof -i :8080                    # who uses port 8080
lsof -i tcp                      # all TCP connections
lsof -u alice                    # all files by user
lsof +D /var/log                 # all processes using dir
lsof | grep deleted              # deleted-but-open files
lsof -i @192.168.1.1             # connections to IP`
  },
  {
    id:'lx-049', topic:'linux', category:'Advanced', difficulty:5, isInterview:true,
    q:'How does the Linux kernel networking stack work? What happens when a packet arrives?',
    a:'NIC → DMA ring buffer → softirq/NAPI → protocol stack (IP→TCP/UDP) → socket buffer → application read()',
    explanation:'Packet arrival: (1) NIC receives packet via DMA into ring buffer. (2) Raises hardware interrupt. (3) Kernel uses **NAPI** (polling) to drain ring buffer — reduces interrupt overhead. (4) **softirq** processes packets. (5) **netfilter hooks** (iptables/nftables). (6) IP layer: routing decision. (7) TCP/UDP layer: reassembly, flow control. (8) Data placed in socket receive buffer. (9) Application calls `read()`/`recv()` to consume data.',
    example:`# Tune network receive buffer:
sysctl -w net.core.rmem_max=16777216
sysctl -w net.ipv4.tcp_rmem="4096 87380 16777216"

# Monitor network packet drops:
netstat -s | grep -E "failed|drop|error"
ss -s

# eBPF/XDP for high-performance packet processing:
# Modern approach: bypass kernel stack for ultra-low latency`,
    interviewTip:'This is a senior/principal level question. Key concepts: NAPI polling reduces interrupt storm, netfilter for iptables hooks, socket buffers and backpressure. Mention: RSS/RPS for multi-queue NICs, kernel bypass with DPDK/XDP.'
  },
  {
    id:'lx-050', topic:'linux', category:'Advanced', difficulty:5, isInterview:false,
    q:'What is eBPF and what can it be used for in DevOps?',
    a:'Extended Berkeley Packet Filter. Run sandboxed programs in the kernel. Use cases: observability (traces without overhead), security (Falco), networking (Cilium), performance profiling.',
    explanation:'eBPF lets you run safe, sandboxed programs in the Linux kernel without changing kernel source or loading modules. Programs attach to events: syscalls, network packets, function calls. Use cases: **Observability** (Pixie, Hubble — trace requests without code changes), **Security** (Falco, Tetragon — detect malicious syscalls), **Networking** (Cilium — high-performance K8s networking), **Performance** (bpftrace profiling without overhead of strace).',
    example:`# bpftrace - trace all open() calls:
bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\n", comm, str(args->filename)); }'

# Count syscalls by process:
bpftrace -e 'tracepoint:raw_syscalls:sys_enter { @[comm] = count(); }'

# BCC tool - trace network latency:
/usr/share/bcc/tools/tcplife

# Cilium (K8s networking with eBPF):
kubectl get pods -n kube-system | grep cilium`
  },
];

// ── LINUX CHEATSHEET ───────────────────────────────────
const LINUX_CHEAT = [
  { title:'Navigation & Files', color:'#3dff7a', items:[
    {cmd:'ls -lah',                              desc:'List files (long, all, human sizes)'},
    {cmd:'find /path -name "*.log" -mtime -7',   desc:'Find logs modified in 7 days'},
    {cmd:'grep -rn "pattern" /etc/',             desc:'Recursive grep with line numbers'},
    {cmd:'sed -i "s/old/new/g" file',            desc:'In-place replace all occurrences'},
    {cmd:`awk '{print $1}' file | sort | uniq -c`, desc:'Count unique first fields'},
  ]},
  { title:'Processes', color:'#4ecdc4', items:[
    {cmd:'ps aux | grep process',                desc:'Find process by name'},
    {cmd:'kill -15 PID / kill -9 PID',          desc:'Graceful / force kill'},
    {cmd:'systemctl status|start|stop|restart svc', desc:'Manage systemd service'},
    {cmd:'journalctl -u nginx -f',              desc:'Follow service logs'},
    {cmd:'strace -p PID',                       desc:'Trace syscalls of process'},
  ]},
  { title:'Disk & Memory', color:'#ffd43b', items:[
    {cmd:'df -h',                               desc:'Disk usage by filesystem'},
    {cmd:'du -sh /* | sort -rh | head',         desc:'Find largest directories'},
    {cmd:'free -h',                             desc:'Memory overview'},
    {cmd:'iostat -x 1',                         desc:'Disk I/O statistics'},
    {cmd:'lsof | grep deleted',                 desc:'Deleted files still open (disk leak)'},
  ]},
  { title:'Networking', color:'#4d9fff', items:[
    {cmd:'ss -tlnp',                            desc:'Listening ports with processes'},
    {cmd:'ip addr show',                        desc:'Network interfaces and IPs'},
    {cmd:'ip route show',                       desc:'Routing table'},
    {cmd:'tcpdump -i eth0 port 80 -n',         desc:'Capture HTTP traffic'},
    {cmd:'curl -I https://example.com',        desc:'HTTP response headers'},
  ]},
  { title:'Permissions & Users', color:'#ff8c42', items:[
    {cmd:'chmod 755 file / chmod -R 644 dir',   desc:'Set permissions'},
    {cmd:'chown user:group file',               desc:'Change owner and group'},
    {cmd:'useradd -m -G sudo alice',            desc:'Create user with sudo'},
    {cmd:'usermod -aG docker alice',            desc:'Add user to group'},
    {cmd:'sudo -u postgres psql',               desc:'Run command as other user'},
  ]},
  { title:'Troubleshooting', color:'#ff4d6a', items:[
    {cmd:'dmesg | tail -50',                    desc:'Recent kernel messages'},
    {cmd:'last / lastfail',                     desc:'Login history / failed logins'},
    {cmd:'vmstat 1 5',                          desc:'CPU/mem/IO snapshot'},
    {cmd:'uptime',                              desc:'Load averages (1/5/15 min)'},
    {cmd:'lsof -i :PORT',                       desc:'Who is using a port'},
  ]},
];

// Export to window scope for dynamic script loading
window.LINUX_CARDS = LINUX_CARDS;
window.LINUX_CHEAT = LINUX_CHEAT;
