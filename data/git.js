// ═══════════════════════════════════════════════════════
// GIT.JS — 45 verified cards, Beginner → Expert
// ═══════════════════════════════════════════════════════

const GIT_CARDS = [
  {id:'git-001',topic:'git',category:'Basics',difficulty:1,isInterview:false,
    q:'What does `git init` do?',
    a:'Creates a new empty Git repository in the current directory (creates a hidden .git folder).',
    explanation:'`git init` initialises a new repository. The `.git` folder stores all repository data: objects, refs, configuration, hooks. Deleting `.git` destroys all version history. `git init --bare` creates a bare repo (no working tree) used for remote/server repos.',
    example:`git init                    # init in current dir
git init myproject          # create new dir + init
git init --bare repo.git    # server-side bare repo`},

  {id:'git-002',topic:'git',category:'Basics',difficulty:1,isInterview:false,
    q:'What is the Git staging area (index)?',
    a:'A preparation area between your working directory and the repository. `git add` moves changes here before committing.',
    explanation:'Git has three areas: **Working Directory** (your files), **Staging Area/Index** (changes prepared for next commit), **Repository** (.git history). `git add` stages changes. `git commit` takes everything staged and creates a commit. This lets you craft precise commits from partial changes.',
    example:`# Workflow:
git add file.py             # stage specific file
git add -p                  # stage hunks interactively
git add .                   # stage all changes
git status                  # see staged vs unstaged
git commit -m "feat: add login"`},

  {id:'git-003',topic:'git',category:'Basics',difficulty:1,isInterview:true,
    q:'What is the difference between `git fetch` and `git pull`?',
    a:'fetch: downloads remote changes but does NOT merge.\npull: fetch + merge (or rebase) into current branch.',
    explanation:'`git fetch` updates your remote-tracking branches (`origin/main`) but leaves your local branches untouched. You can then inspect changes before integrating. `git pull` is `git fetch` + `git merge` (or `git rebase` if `pull.rebase=true`). Prefer `git fetch` + explicit merge/rebase for more control.',
    example:`git fetch origin            # download, don't merge
git diff main origin/main   # see what changed
git merge origin/main       # now merge

# vs:
git pull origin main        # fetch + merge in one step
git pull --rebase           # fetch + rebase instead`,
    interviewTip:'Common answer mistake: saying pull is safer. Actually fetch+merge gives more control. Interviewers like: "I prefer fetch to inspect changes first."'},

  {id:'git-004',topic:'git',category:'Basics',difficulty:1,isInterview:false,
    q:'What does `git status` show and what do the file states mean?',
    a:'Shows: untracked files, modified tracked files, staged changes, branch status vs remote.',
    explanation:'File states: **Untracked**: new file Git doesn\'t know about. **Modified**: tracked file changed but not staged. **Staged**: change in index, ready to commit. **Committed**: in the repository. Use `git status -s` for short format: `M`=modified, `A`=added, `?`=untracked, `D`=deleted.',
    example:`git status
git status -s               # short format
# ?? file.py  = untracked
#  M file.py  = modified (unstaged)
# M  file.py  = modified (staged)
# A  file.py  = new file staged`},

  {id:'git-005',topic:'git',category:'Commits',difficulty:1,isInterview:false,
    q:'How do you undo the last commit but keep the changes staged?',
    a:'git reset --soft HEAD~1',
    explanation:'`git reset` moves the HEAD pointer. `--soft`: move HEAD, keep changes staged. `--mixed` (default): move HEAD, unstage changes, keep in working dir. `--hard`: move HEAD, discard all changes. `HEAD~1` means one commit back. Never reset commits that have been pushed to a shared remote.',
    example:`git reset --soft HEAD~1     # undo commit, keep staged
git reset HEAD~1            # undo commit, unstage changes
git reset --hard HEAD~1     # undo commit, discard changes ⚠
git reset --hard origin/main # reset to match remote`},

  {id:'git-006',topic:'git',category:'Commits',difficulty:2,isInterview:true,
    q:'What is `git rebase` and when should you use it vs merge?',
    a:'rebase: replays commits on top of another branch (linear history).\nmerge: creates a merge commit (preserves branch history).',
    explanation:'`git merge` combines two branches with a merge commit, preserving full history. `git rebase` rewrites commits as if the branch started from the target — creates a cleaner linear history. **Use merge** for: integrating feature branches into main (preserve context). **Use rebase** for: updating a feature branch with latest main before merging, cleaning up local commits before PR.',
    example:`# Merge (preserves history):
git checkout main
git merge feature-branch    # creates merge commit

# Rebase (linear history):
git checkout feature-branch
git rebase main             # replay on top of main
# Then:
git checkout main
git merge feature-branch    # now fast-forward only`,
    interviewTip:'"Never rebase public/shared branches" — rebase rewrites history, breaking others\' work. Golden rule: rebase local, merge public. Also: `git rebase -i` for interactive cleanup.'},

  {id:'git-007',topic:'git',category:'Branching',difficulty:1,isInterview:false,
    q:'How do you create and switch to a new branch?',
    a:`git checkout -b branchname    (old way)
git switch -c branchname      (new, preferred)`,
    explanation:'`git switch` was introduced in Git 2.23 as a clearer alternative to `checkout` for branch operations. `-c` creates the branch. `git branch name` creates but doesn\'t switch. `git branch -d name` deletes. `git branch -a` lists all branches including remote-tracking.',
    example:`git switch -c feature/login   # create + switch
git branch                     # list local branches
git branch -a                  # list all incl. remote
git branch -d feature/done     # delete merged branch
git branch -D feature/force    # force delete`},

  {id:'git-008',topic:'git',category:'Branching',difficulty:2,isInterview:true,
    q:'What is a fast-forward merge and when does it happen?',
    a:'When the target branch has no new commits since the feature branch diverged — Git just moves the pointer forward without a merge commit.',
    explanation:'Fast-forward is possible when the commit graph is linear — main hasn\'t changed since you branched. Git moves the main pointer to the tip of the feature branch. No merge commit is created. Use `--no-ff` to force a merge commit and preserve branch history. CI/CD workflows often prefer `--no-ff` for clear feature tracking.',
    example:`# Fast-forward (linear graph):
git checkout main
git merge feature/login        # FF if main unchanged

# Force merge commit (preserves branch history):
git merge --no-ff feature/login

# See graph:
git log --oneline --graph`,
    interviewTip:'Draw it out mentally: if the graph is a straight line, it\'s fast-forward. Good answer: explain the squash merge too — `git merge --squash` for clean history.'},

  {id:'git-009',topic:'git',category:'Remote',difficulty:1,isInterview:false,
    q:'What is `git remote` and how do you add/view remotes?',
    a:`git remote -v               # list remotes
git remote add origin URL    # add remote named 'origin'`,
    explanation:'A remote is an alias for a repository URL. `origin` is the conventional name for the primary remote (where you cloned from). You can have multiple remotes: `upstream` for the original repo in forks. `git remote -v` shows fetch and push URLs. `git remote set-url` changes the URL.',
    example:`git remote -v
git remote add origin git@github.com:user/repo.git
git remote add upstream git@github.com:original/repo.git
git remote remove origin
git remote rename origin github`},

  {id:'git-010',topic:'git',category:'Stash',difficulty:2,isInterview:false,
    q:'What does `git stash` do and how do you use it?',
    a:'Temporarily saves uncommitted changes to a stack, cleaning the working directory. Useful for switching branches mid-work.',
    explanation:'`git stash` saves both staged and unstaged changes, leaving a clean working tree. The stash is a stack — multiple stashes are possible. `git stash pop` applies the most recent stash and removes it. `git stash apply` applies but keeps it. `git stash -u` includes untracked files.',
    example:`git stash                   # save changes
git stash push -m "login wip"  # with message
git stash list               # see all stashes
git stash pop                # apply + remove top
git stash apply stash@{1}    # apply specific stash
git stash drop stash@{0}     # delete stash
git stash clear              # delete all stashes`},

  {id:'git-011',topic:'git',category:'History',difficulty:2,isInterview:false,
    q:'How do you view and filter Git history effectively?',
    a:'git log --oneline --graph --decorate --all',
    explanation:'`git log` has many useful flags. `--oneline`: compact one line per commit. `--graph`: ASCII branch graph. `--all`: include all branches. `--author`: filter by author. `--since / --until`: date filtering. `--grep`: search commit messages. `-p`: show diffs. `-S "code"`: find commits that added/removed a string.',
    example:`git log --oneline --graph --all
git log --author="Alice" --since="2 weeks ago"
git log --grep="fix:" --oneline
git log -p --follow file.py     # history of a file
git log -S "function loginUser" # when was this added?
git shortlog -sn                # commits per author`},

  {id:'git-012',topic:'git',category:'History',difficulty:2,isInterview:false,
    q:'What is `git cherry-pick` and when is it useful?',
    a:'Apply a specific commit from another branch onto the current branch.',
    explanation:'Cherry-pick applies a single commit\'s changes without merging the whole branch. Useful for: hotfixes (apply the fix commit from main to a release branch), selective backporting, or taking one feature from an incomplete branch. Creates a **new commit** with a new SHA. The original commit still exists on its branch.',
    example:`git log feature/auth --oneline
# abc1234 fix: correct token expiry

git cherry-pick abc1234         # apply that commit here
git cherry-pick abc1234 def5678 # multiple commits
git cherry-pick main~3..main    # range of commits`},

  {id:'git-013',topic:'git',category:'Commits',difficulty:2,isInterview:false,
    q:'How do you amend the last commit (change message or add files)?',
    a:'git commit --amend\nWARNING: never amend pushed commits.',
    explanation:'`--amend` replaces the last commit with a new one containing the staged changes (if any) and/or a new message. Since it rewrites history (new SHA), **never amend commits you\'ve already pushed** to a shared remote — it causes divergence for collaborators.',
    example:`# Change message only:
git commit --amend -m "fix: corrected login bug"

# Add forgotten file:
git add forgotten.py
git commit --amend --no-edit    # keep same message

# After amend, push needs force:
git push --force-with-lease     # safer than --force`},

  {id:'git-014',topic:'git',category:'Tags',difficulty:2,isInterview:false,
    q:'What is the difference between a lightweight and annotated Git tag?',
    a:'Lightweight: just a pointer to a commit.\nAnnotated: full object with tagger, date, message, optional signature.',
    explanation:'Use **annotated tags** for releases — they contain metadata (who tagged, when, release notes) and can be GPG-signed. **Lightweight tags** are just a named pointer, like a branch that doesn\'t move. GitHub/GitLab release workflows use annotated tags. `git describe` uses annotated tags.',
    example:`git tag v1.0.0                          # lightweight
git tag -a v1.0.0 -m "Release 1.0.0"   # annotated
git tag                                 # list tags
git push origin v1.0.0                 # push tag
git push origin --tags                 # push all tags
git tag -d v1.0.0                      # delete local tag`},

  {id:'git-015',topic:'git',category:'Advanced',difficulty:3,isInterview:true,
    q:'What is `git rebase -i` (interactive rebase) and what can you do with it?',
    a:'Rewrite the last N commits: squash, reorder, edit messages, drop commits.',
    explanation:'Interactive rebase opens an editor with a list of commits and actions: `pick` (keep), `squash`/`s` (combine with previous), `fixup`/`f` (squash, discard message), `reword`/`r` (edit message), `edit`/`e` (pause to amend), `drop`/`d` (delete). Use it to clean up messy local commits before a PR. Never rebase pushed commits.',
    example:`git rebase -i HEAD~5           # edit last 5 commits
git rebase -i main             # all commits since main

# In editor:
pick abc1234 feat: add login
squash def5678 wip
squash ghi9012 more wip
reword jkl3456 fix typo
drop mno7890 debug commit`,
    interviewTip:'Shows senior-level Git fluency. Mention: use `--autosquash` with `fixup!` commit messages to automate squash. And `--force-with-lease` instead of `--force` when pushing rebased branches.'},

  {id:'git-016',topic:'git',category:'Advanced',difficulty:3,isInterview:true,
    q:'What is `git bisect` and how does it help debug?',
    a:'Binary search through commit history to find which commit introduced a bug.',
    explanation:'`git bisect` automates binary search: you mark a known-good and known-bad commit, then Git checks out the midpoint. You test and mark good/bad. Git narrows down to the first bad commit in O(log n) steps. `git bisect run <test-script>` fully automates it with an exit-code-based test.',
    example:`git bisect start
git bisect bad                  # current commit is broken
git bisect good v1.0.0          # v1.0.0 was working
# Git checks out middle commit
# Test it, then:
git bisect good / git bisect bad
# Repeat until Git identifies the culprit
git bisect reset                # back to original HEAD

# Automated:
git bisect run npm test         # auto-tests each commit`,
    interviewTip:'Knowing `git bisect` shows debugging sophistication. Very impressive in interviews. Also mention: `--first-parent` for merge-heavy repos.'},

  {id:'git-017',topic:'git',category:'Advanced',difficulty:3,isInterview:false,
    q:'What is `git reflog` and when is it a lifesaver?',
    a:'Records every movement of HEAD — lets you recover lost commits, branches, or after bad resets.',
    explanation:'`git reflog` shows the history of where HEAD has pointed, including after resets, rebases, and branch deletions that are no longer in `git log`. Everything exists in Git objects for ~90 days before garbage collection. If you accidentally `git reset --hard` past important commits, `git reflog` can find the SHA and you can `git checkout` or `git reset` back to it.',
    example:`git reflog                      # HEAD movement log
git reflog show feature-branch  # specific branch

# Recover after bad reset:
git reflog
# find: abc1234 HEAD@{3}: commit: the work I lost
git reset --hard abc1234        # recover!
git checkout -b recovered abc1234  # or create branch`},

  {id:'git-018',topic:'git',category:'Workflows',difficulty:2,isInterview:true,
    q:'What is the Git Flow branching strategy?',
    a:'Main branches: main (stable), develop (integration). Supporting: feature/*, release/*, hotfix/*',
    explanation:'Git Flow defines: **main**: production-ready code. **develop**: integration branch. **feature/**: branch from develop, merge back. **release/**: branch from develop for release prep, merge to both main + develop. **hotfix/**: branch from main, merge to both. Widely used but considered heavyweight for modern CI/CD — GitHub Flow (branch + PR to main) is now more common.',
    example:`# Feature:
git checkout -b feature/login develop
# ... develop ...
git merge --no-ff feature/login develop

# Release:
git checkout -b release/1.0 develop
# bump version, bug fixes...
git merge --no-ff release/1.0 main
git tag -a v1.0.0

# Hotfix:
git checkout -b hotfix/1.0.1 main
git merge --no-ff hotfix/1.0.1 main
git merge --no-ff hotfix/1.0.1 develop`,
    interviewTip:'Know both Git Flow and GitHub Flow. GitHub Flow: only one main branch, feature branches, PRs. Simpler, works well with CI/CD. Trunk-based development: short-lived branches, merge to main daily.'},

  {id:'git-019',topic:'git',category:'Undoing',difficulty:2,isInterview:true,
    q:'What is the difference between `git reset` and `git revert`?',
    a:'reset: rewrites history (moves HEAD backward).\nrevert: creates a NEW commit that undoes a previous commit.',
    explanation:'`git reset` moves HEAD to an earlier commit, effectively removing commits from history. Safe only for local/unpushed changes. `git revert` creates a new commit that applies the inverse of the target commit. Safe for pushed commits — it doesn\'t rewrite history. For production hotfixes, `git revert` is almost always the right choice.',
    example:`# Revert (safe for pushed commits):
git revert abc1234              # creates undo-commit
git revert HEAD~3..HEAD         # revert last 3 commits

# Reset (only for unpushed work):
git reset --soft HEAD~1         # keep changes staged
git reset --mixed HEAD~1        # unstage changes
git reset --hard HEAD~1         # discard changes ⚠`,
    interviewTip:'Critical distinction. Rule: if it\'s already pushed, use revert. If local only, reset is fine. `git revert --no-commit` lets you revert multiple commits then commit once.'},

  {id:'git-020',topic:'git',category:'Workflows',difficulty:3,isInterview:true,
    q:'What is a Pull Request / Merge Request workflow?',
    a:'Branch → commit → push → open PR → code review → CI checks → merge to main.',
    explanation:'PR workflow: (1) Create feature branch. (2) Commit changes. (3) Push branch to remote. (4) Open a Pull Request (GitHub) / Merge Request (GitLab). (5) Automated CI runs (tests, lint, security scan). (6) Code review — teammates comment. (7) Address feedback. (8) Approved + CI passes → merge. PR is the unit of code review and the gate for main branch quality.',
    example:`git switch -c feature/user-auth
# ... make changes ...
git add . && git commit -m "feat: add JWT auth"
git push origin feature/user-auth

# Open PR on GitHub UI, then after approval:
git switch main
git pull origin main   # now contains the merged feature`,
    interviewTip:'Mention: squash merge vs merge commit vs rebase merge in GitHub. Protected branches (require PR + reviews + CI to merge). Branch protection rules, CODEOWNERS files.'},

  {id:'git-021',topic:'git',category:'Config',difficulty:2,isInterview:false,
    q:'How do you configure Git identity and global settings?',
    a:`git config --global user.name "Alice"
git config --global user.email "alice@example.com"`,
    explanation:'Git config has three levels: `--system` (all users), `--global` (~/.gitconfig, your user), `--local` (this repo only, .git/config). Each level overrides the one above. Essential: name, email, default branch name, editor, aliases. `git config --list` shows all settings.',
    example:`git config --global user.name "Alice"
git config --global user.email "alice@work.com"
git config --global core.editor vim
git config --global init.defaultBranch main
git config --global pull.rebase true          # always rebase on pull
git config --global alias.st "status -s"
git config --list --global`},

  {id:'git-022',topic:'git',category:'Advanced',difficulty:4,isInterview:false,
    q:'What is `git worktree` and when is it useful?',
    a:'Check out multiple branches simultaneously in separate directories — without stashing or clone duplication.',
    explanation:'`git worktree add` creates an additional working tree linked to the same repository. Useful for: working on a hotfix while in the middle of a feature (no stash needed), comparing two branches side-by-side, running tests on two versions simultaneously. Each worktree has its own index and checked-out branch.',
    example:`git worktree add ../hotfix hotfix/1.0.1  # new dir for hotfix branch
git worktree list                          # list worktrees
# ... fix hotfix in ../hotfix ...
git worktree remove ../hotfix             # clean up`},

  {id:'git-023',topic:'git',category:'Advanced',difficulty:4,isInterview:true,
    q:'How do you handle merge conflicts?',
    a:'Open conflicting files, choose/combine changes between <<<, ===, >>> markers, `git add`, then `git commit`.',
    explanation:'Conflict markers: `<<<<<<< HEAD` = your changes, `=======` = separator, `>>>>>>> branch` = incoming changes. You must manually resolve by editing the file to the desired final state, removing all markers. Then stage the resolved file and commit. Tools: `git mergetool` (vimdiff, meld, kdiff3), VS Code built-in merge editor.',
    example:`# After git merge or git rebase with conflicts:
git status                              # shows conflicting files
# Edit files, resolve markers:
<<<<<<< HEAD
const port = 3000;
=======
const port = 8080;
>>>>>>> feature
# Choose one or combine, remove markers

git add resolved_file.js
git commit                              # complete merge
# Or to abort:
git merge --abort`,
    interviewTip:'Practice this. Also: `git diff --diff-filter=U` shows only conflicting files. For rebase conflicts: `git rebase --continue` after resolving, `git rebase --abort` to cancel.'},

  {id:'git-024',topic:'git',category:'Security',difficulty:3,isInterview:false,
    q:'How do you remove a sensitive file accidentally committed to Git history?',
    a:'git filter-repo (preferred) or BFG Repo Cleaner. Must force-push and all clones must re-clone.',
    explanation:'`git rm` only removes the file from the working tree — it\'s still in history. To purge from all history: `git filter-repo --path secrets.env --invert-paths` rewrites the entire history. `BFG Repo Cleaner` is faster for large repos. After rewriting, force-push all branches, rotate the leaked credentials immediately, and notify all collaborators to re-clone.',
    example:`# Install git-filter-repo, then:
git filter-repo --path secrets.env --invert-paths
git push origin --force --all
git push origin --force --tags

# Or BFG:
bfg --delete-files secrets.env
git push --force

# CRITICAL: rotate/revoke the leaked credentials!`},

  {id:'git-025',topic:'git',category:'Hooks',difficulty:3,isInterview:false,
    q:'What are Git hooks and how are they used in DevOps?',
    a:'Scripts in .git/hooks/ that run automatically on Git events: pre-commit, commit-msg, pre-push, post-receive.',
    explanation:'**Client-side hooks**: `pre-commit` (run linters, tests before commit), `commit-msg` (validate message format), `pre-push` (run full test suite before push). **Server-side hooks**: `pre-receive` (reject non-compliant pushes), `post-receive` (trigger CI/CD deployment). Tools: Husky (Node.js), pre-commit (Python) make hooks shareable across teams.',
    example:`# .git/hooks/pre-commit (executable):
#!/bin/sh
npm run lint || exit 1    # block commit if lint fails

# commitlint (via Husky):
# package.json
"husky": {
  "hooks": {
    "commit-msg": "commitlint --edit $1",
    "pre-commit": "lint-staged"
  }
}`},
];

// ── GIT CHEATSHEET ──────────────────────────────────────
const GIT_CHEAT = [
  { title:'Setup', color:'#f05032', items:[
    {cmd:'git config --global user.name "Name"',   desc:'Set global username'},
    {cmd:'git config --global user.email "e@m"',   desc:'Set global email'},
    {cmd:'git init',                                desc:'Initialise repository'},
    {cmd:'git clone URL',                           desc:'Clone remote repository'},
  ]},
  { title:'Core Workflow', color:'#ff8c42', items:[
    {cmd:'git status / git status -s',              desc:'Show working tree status'},
    {cmd:'git add . / git add -p',                  desc:'Stage all / interactive stage'},
    {cmd:'git commit -m "message"',                 desc:'Commit with message'},
    {cmd:'git commit --amend --no-edit',            desc:'Amend last commit'},
    {cmd:'git push origin branch',                  desc:'Push to remote'},
    {cmd:'git pull --rebase',                       desc:'Pull and rebase'},
  ]},
  { title:'Branching', color:'#ffd43b', items:[
    {cmd:'git switch -c feature/name',              desc:'Create and switch branch'},
    {cmd:'git branch / branch -a',                  desc:'List local / all branches'},
    {cmd:'git branch -d / -D name',                 desc:'Delete branch (safe / force)'},
    {cmd:'git merge --no-ff branch',                desc:'Merge with merge commit'},
    {cmd:'git rebase main',                         desc:'Rebase onto main'},
    {cmd:'git cherry-pick abc1234',                 desc:'Apply specific commit'},
  ]},
  { title:'History', color:'#4ecdc4', items:[
    {cmd:'git log --oneline --graph --all',         desc:'Visual commit history'},
    {cmd:'git log -p file.py',                      desc:'File change history with diff'},
    {cmd:'git log -S "term"',                       desc:'Find when code was added/removed'},
    {cmd:'git blame file.py',                       desc:'Who changed each line'},
    {cmd:'git diff main..feature',                  desc:'Diff between branches'},
    {cmd:'git reflog',                              desc:'HEAD movement history (recovery)'},
  ]},
  { title:'Undoing', color:'#ff4d6a', items:[
    {cmd:'git revert HEAD',                         desc:'Undo last commit (safe, new commit)'},
    {cmd:'git reset --soft HEAD~1',                 desc:'Undo commit, keep staged'},
    {cmd:'git reset --hard HEAD~1',                 desc:'Undo commit, discard changes ⚠'},
    {cmd:'git checkout -- file.py',                 desc:'Discard working dir changes'},
    {cmd:'git restore file.py',                     desc:'Discard changes (modern)'},
    {cmd:'git restore --staged file.py',            desc:'Unstage file'},
  ]},
  { title:'Stash', color:'#b066ff', items:[
    {cmd:'git stash push -m "message"',             desc:'Stash with description'},
    {cmd:'git stash list',                          desc:'List stashes'},
    {cmd:'git stash pop',                           desc:'Apply + remove top stash'},
    {cmd:'git stash apply stash@{1}',               desc:'Apply specific stash'},
  ]},
  { title:'Remote', color:'#79c0ff', items:[
    {cmd:'git remote -v',                           desc:'List remotes'},
    {cmd:'git remote add origin URL',               desc:'Add remote'},
    {cmd:'git fetch --all',                         desc:'Fetch all remotes'},
    {cmd:'git push --force-with-lease',             desc:'Safer force push'},
    {cmd:'git push origin --delete branch',         desc:'Delete remote branch'},
  ]},
];

// Export to window scope for dynamic script loading
window.GIT_CARDS = GIT_CARDS;
window.GIT_CHEAT = GIT_CHEAT;
