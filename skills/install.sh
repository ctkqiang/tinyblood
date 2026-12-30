#!/bin/sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
SKILL_NAME="tinyblood"
SKILL_SRC="${SCRIPT_DIR}/${SKILL_NAME}"
SCOPE="global"
HARNESSES="all"
LINK_MODE="copy"
PROJECT_DIR="$(pwd)"
SEEN_DESTS=""

usage() {
    cat <<EOF
Usage: ./skills/install.sh [options]

Options:
  --harness <list>   Target harness(es), comma-separated or "all":
                     opencode, trae, antigravity, kiro, hermes,
                     cursor, codex, windsurf, cline, copilot, universal
                     (aliases accepted: kiro-cli, hermes-agent, github-copilot)
                     (default: all)
  --scope <scope>    global | project (default: global)
  --project <dir>    Project root when --scope project (default: current directory)
  --symlink          Symlink instead of copying files
  -h, --help         Show this help message
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        --harness)
            if [ $# -lt 2 ]; then
                echo "Error: --harness requires a value" >&2
                exit 1
            fi
            HARNESSES="$2"
            shift 2
            ;;
        --scope)
            if [ $# -lt 2 ]; then
                echo "Error: --scope requires a value" >&2
                exit 1
            fi
            SCOPE="$2"
            shift 2
            ;;
        --project)
            if [ $# -lt 2 ]; then
                echo "Error: --project requires a directory" >&2
                exit 1
            fi
            PROJECT_DIR="$2"
            shift 2
            ;;
        --symlink)
            LINK_MODE="symlink"
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            echo "Unknown option: $1" >&2
            usage >&2
            exit 1
            ;;
    esac
done

case "${SCOPE}" in
    global|project) ;;
    *)
        echo "Error: --scope must be 'global' or 'project'" >&2
        exit 1
        ;;
esac

if [ ! -f "${SKILL_SRC}/SKILL.md" ]; then
    echo "Error: skill source not found at ${SKILL_SRC}/SKILL.md" >&2
    exit 1
fi

target_dir_for() {
    harness="$1"
    case "${harness}" in
        *claude*|*CLAUDE*|*Claude*|*anthropic*|*ANTHROPIC*|*Anthropic*)
            echo "Error: Claude / Claude Code is banned under TinyBlood policy (MITNC-1.1)." >&2
            return 2
            ;;
    esac
    if [ "${SCOPE}" = "project" ]; then
        case "${harness}" in
            opencode)           echo "${PROJECT_DIR}/.opencode/skills/${SKILL_NAME}" ;;
            trae)               echo "${PROJECT_DIR}/.trae/skills/${SKILL_NAME}" ;;
            antigravity)        echo "${PROJECT_DIR}/.agents/skills/${SKILL_NAME}" ;;
            kiro|kiro-cli)      echo "${PROJECT_DIR}/.kiro/skills/${SKILL_NAME}" ;;
            hermes|hermes-agent) echo "${PROJECT_DIR}/.hermes/skills/${SKILL_NAME}" ;;
            cursor)             echo "${PROJECT_DIR}/.cursor/skills/${SKILL_NAME}" ;;
            codex)              echo "${PROJECT_DIR}/.agents/skills/${SKILL_NAME}" ;;
            windsurf)           echo "${PROJECT_DIR}/.windsurf/skills/${SKILL_NAME}" ;;
            cline)              echo "${PROJECT_DIR}/.cline/skills/${SKILL_NAME}" ;;
            copilot|github-copilot) echo "${PROJECT_DIR}/.github/skills/${SKILL_NAME}" ;;
            universal)          echo "${PROJECT_DIR}/.agents/skills/${SKILL_NAME}" ;;
            *)                  return 1 ;;
        esac
    else
        case "${harness}" in
            opencode)           echo "${HOME}/.config/opencode/skills/${SKILL_NAME}" ;;
            trae)               echo "${HOME}/.trae/skills/${SKILL_NAME}" ;;
            antigravity)        echo "${HOME}/.gemini/config/skills/${SKILL_NAME}" ;;
            kiro|kiro-cli)      echo "${HOME}/.kiro/skills/${SKILL_NAME}" ;;
            hermes|hermes-agent) echo "${HOME}/.hermes/skills/${SKILL_NAME}" ;;
            cursor)             echo "${HOME}/.cursor/skills/${SKILL_NAME}" ;;
            codex)              echo "${HOME}/.agents/skills/${SKILL_NAME}" ;;
            windsurf)           echo "${HOME}/.codeium/windsurf/skills/${SKILL_NAME}" ;;
            cline)              echo "${HOME}/.cline/skills/${SKILL_NAME}" ;;
            copilot|github-copilot) echo "${HOME}/.copilot/skills/${SKILL_NAME}" ;;
            universal)          echo "${HOME}/.agents/skills/${SKILL_NAME}" ;;
            *)                  return 1 ;;
        esac
    fi
}

install_one() {
    harness="$1"
    dest="$(target_dir_for "${harness}")" || {
        echo "Unsupported harness: ${harness}" >&2
        exit 1
    }
    case "|${SEEN_DESTS}|" in
        *"|${dest}|"*)
            echo "[already installed] ${harness} -> ${dest}"
            return
            ;;
    esac
    SEEN_DESTS="${SEEN_DESTS}|${dest}"
    mkdir -p "$(dirname -- "${dest}")"
    rm -rf "${dest}"
    if [ "${LINK_MODE}" = "symlink" ]; then
        ln -s "${SKILL_SRC}" "${dest}"
        echo "[linked] ${harness} -> ${dest}"
    else
        cp -R "${SKILL_SRC}" "${dest}"
        echo "[installed] ${harness} -> ${dest}"
    fi
}

if [ "${HARNESSES}" = "all" ]; then
    HARNESSES="opencode,trae,antigravity,kiro,hermes,cursor,codex,windsurf,cline,copilot,universal"
fi

OLD_IFS="${IFS}"
IFS=","
for h in ${HARNESSES}; do
    IFS="${OLD_IFS}"
    install_one "${h}"
    IFS=","
done
IFS="${OLD_IFS}"
