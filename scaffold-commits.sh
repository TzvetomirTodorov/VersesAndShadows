#!/bin/bash
# ╔═══════════════════════════════════════════════════════════════╗
# ║  VERSES & SHADOWS — Scaffold Commits Script                  ║
# ║  Usage: ./scaffold-commits.sh "commit message"               ║
# ║  Stages all changes, commits with message, and pushes.       ║
# ║  Same pattern as PawsTrack & HYOW scaffold scripts.          ║
# ╚═══════════════════════════════════════════════════════════════╝

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if commit message was provided
if [ -z "$1" ]; then
    echo -e "${RED}❌ Error: Please provide a commit message${NC}"
    echo -e "${YELLOW}Usage: ./scaffold-commits.sh \"feat: add poem editor\"${NC}"
    echo ""
    echo "Conventional commit prefixes:"
    echo "  feat:     New feature"
    echo "  fix:      Bug fix"
    echo "  docs:     Documentation"
    echo "  style:    Formatting, styling"
    echo "  refactor: Code refactoring"
    echo "  test:     Adding tests"
    echo "  chore:    Maintenance tasks"
    echo "  perf:     Performance improvements"
    echo "  ci:       CI/CD changes"
    exit 1
fi

COMMIT_MSG="$1"

echo -e "${BLUE}📖 Verses & Shadows — Scaffold Commits${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Show what's changed
echo -e "\n${YELLOW}📝 Changes to be committed:${NC}"
git status --short

# Stage all changes
echo -e "\n${BLUE}➕ Staging all changes...${NC}"
git add -A

# Commit with the provided message
echo -e "${BLUE}💾 Committing: ${NC}${COMMIT_MSG}"
git commit -m "$COMMIT_MSG"

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Commit failed${NC}"
    exit 1
fi

# Push to remote
echo -e "\n${BLUE}🚀 Pushing to remote...${NC}"
git push

if [ $? -eq 0 ]; then
    echo -e "\n${GREEN}✅ Successfully committed and pushed!${NC}"
    echo -e "${GREEN}   Message: ${COMMIT_MSG}${NC}"
else
    echo -e "\n${YELLOW}⚠️  Commit saved locally but push failed.${NC}"
    echo -e "${YELLOW}   Try: git push --set-upstream origin main${NC}"
fi
