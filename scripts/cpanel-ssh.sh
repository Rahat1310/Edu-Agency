#!/usr/bin/env bash

if [[ -z "$CPANEL_SSH_KEY" || -z "$CPANEL_KNOWN_HOSTS" ]]; then
  echo "Set CPANEL_SSH_KEY and CPANEL_KNOWN_HOSTS in Actions secrets." >&2
  exit 1
fi

ssh_dir=$(mktemp -d "$RUNNER_TEMP/cpanel-ssh.XXXXXXXX")
trap 'rm -rf -- "$ssh_dir"' EXIT
install -m 600 /dev/null "$ssh_dir/key"
printf '%s\n' "$CPANEL_SSH_KEY" | tr -d '\r' > "$ssh_dir/key"
printf '%s\n' "$CPANEL_KNOWN_HOSTS" | tr -d '\r' > "$ssh_dir/known_hosts"
if [[ -n "$CPANEL_SSH_PASSPHRASE" ]]; then
  eval "$(ssh-agent -s)" >/dev/null
  trap 'ssh-agent -k >/dev/null || true; rm -rf -- "$ssh_dir"' EXIT
  printf '%s\n' '#!/usr/bin/env bash' 'printf "%s\n" "$CPANEL_SSH_PASSPHRASE"' > "$ssh_dir/askpass"
  chmod 700 "$ssh_dir/askpass"
  SSH_ASKPASS="$ssh_dir/askpass" SSH_ASKPASS_REQUIRE=force ssh-add "$ssh_dir/key" </dev/null
fi
options=(
  -i "$ssh_dir/key"
  -o BatchMode=yes
  -o IdentitiesOnly=yes
  -o ConnectTimeout=15
  -o StrictHostKeyChecking=yes
  -o GlobalKnownHostsFile=/dev/null
  -o "UserKnownHostsFile=$ssh_dir/known_hosts"
)
target="$CPANEL_USER@$CPANEL_HOST"
