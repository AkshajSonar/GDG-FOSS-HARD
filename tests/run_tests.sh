#!/bin/bash
set -e

echo "Verifying commit order..."

# We verify the sequence of only the 'feat:' commits securely via a SHA-256 hash.
# This prevents the answer from being exposed in plaintext.
EXPECTED_HASH="c8c327703b7ac28e0c4323328c3c964279c31357dbcaae7e957aa7f5aad9c76e"

# Fetch all feature commits in chronological order from oldest to newest.
# This makes it completely independent of any new commits (like CI workflow commits)
# added to the top of the history or foundational commits at the bottom.
ACTUAL_COMMITS=$(git log --reverse --format="%s" | grep '^feat:')

# Portable SHA-256 hashing
if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL_HASH=$(printf "%s\n" "$ACTUAL_COMMITS" | sha256sum | awk '{print $1}')
else
  ACTUAL_HASH=$(printf "%s\n" "$ACTUAL_COMMITS" | shasum -a 256 | awk '{print $1}')
fi

if [ "$ACTUAL_HASH" != "$EXPECTED_HASH" ]; then
  echo "Commit order verification failed!"
  echo "The current commit history sequence is incorrect."
  echo "> Hint: Use interactive rebase to reorganize the feature commits into a logical dependency sequence."
  exit 1
fi

echo "Commit order verified successfully."

echo "Running JavaScript tests..."
node test.js
