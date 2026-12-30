#!/bin/sh
# تركيب حارس الصفحات كـpre-push hook في المستودع الحالي.
# شغّله مرة واحدة بعد أي clone جديد:  sh scripts/install-guard-hook.sh
set -e
ROOT=$(git rev-parse --show-toplevel)
HOOK="$ROOT/.git/hooks/pre-push"
cat > "$HOOK" <<'HOOKEOF'
#!/bin/sh
# حارس الصفحات — يمنع الرفع لو أي صفحة HTML جسمها ناقص أو عناصرها الأساسية مش موجودة.
cd "$(git rev-parse --show-toplevel)" || exit 1
if ! command -v node >/dev/null 2>&1; then echo "⚠ حارس الصفحات: node مش موجود — الرفع مكملش الفحص"; exit 0; fi
node scripts/guard-html.mjs || { echo "⛔ الرفع اتوقف: صفحة HTML ناقصة. شغّل: node scripts/guard-html.mjs"; exit 1; }
HOOKEOF
chmod +x "$HOOK"
echo "اتعمل: $HOOK"
