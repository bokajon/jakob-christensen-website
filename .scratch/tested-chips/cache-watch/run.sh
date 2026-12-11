mkdir -p /d/Temp/tested-chips/cache-watch/w
cd /d/Temp/tested-chips/cache-watch/w
echo "Rules: answer in one short sentence." > CLAUDE.md
OUT=../runs.csv; echo "step,model,hit_pct,cache_read,cache_write,uncached,cost_usd,error" > $OUT
rec(){ node -e '
const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const u=j.usage||{};
const r=u.cache_read_input_tokens||0,w=u.cache_creation_input_tokens||0,i=u.input_tokens||0;
console.log([process.argv[2],process.argv[3],(100*r/(r+w+i||1)).toFixed(1),r,w,i,(j.total_cost_usd||0).toFixed(4),j.is_error?"ERR":""].join(","));console.error(process.argv[2],r,w,i)' ../out_$1.json "$1" "$2" >> $OUT; }
step(){ name=$1; model=$2; PROMPT=$3; shift 3; claude --model $model --output-format json --max-budget-usd 0.4 --resume $SID -p "$PROMPT" "$@" > ../out_$name.json 2>../err_$name.txt; rec $name $model; }
claude -p --model sonnet --output-format json --max-budget-usd 0.4 "Remember the word PELICAN. Reply OK." > ../out_0base.json; rec 0base sonnet
SID=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("../out_0base.json","utf8")).session_id)')
step 1control_a sonnet "What word did I ask you to remember? One word."
step 2control_b sonnet "Repeat the word again."
step 3model_haiku haiku "Repeat the word again."
step 4back_sonnet sonnet "Repeat the word again."
step 5tools_changed sonnet "Repeat the word again." "--tools=Read,Bash"
step 6mcp_added sonnet "Repeat the word again." "--mcp-config=../mcp.json"
step 7control_c sonnet "Repeat the word again." "--mcp-config=../mcp.json"
echo "Rules: answer in one short sentence. Also end with the word DONE." > CLAUDE.md
step 8claude_md_edited sonnet "Repeat the word again." "--mcp-config=../mcp.json"
step 9control_d sonnet "Repeat the word again." "--mcp-config=../mcp.json"
sleep 400
step 10after_6min_break sonnet "Repeat the word again." "--mcp-config=../mcp.json"
echo FINISHED
