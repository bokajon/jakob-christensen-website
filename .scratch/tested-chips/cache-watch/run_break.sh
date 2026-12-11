cd /d/Temp/tested-chips/cache-watch/w
OUT=../runs.csv
SID=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("../out_0base.json","utf8")).session_id)')
rec(){ node -e '
const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const u=j.usage||{};
const r=u.cache_read_input_tokens||0,w=u.cache_creation_input_tokens||0,i=u.input_tokens||0;
console.log([process.argv[2],process.argv[3],(100*r/(r+w+i||1)).toFixed(1),r,w,i,(j.total_cost_usd||0).toFixed(4),j.is_error?"ERR":""].join(","))' ../out_$1.json "$1" "$2" >> $OUT; }
step(){ name=$1; claude --model sonnet --output-format json --max-budget-usd 0.4 --resume $SID -p "Repeat the word again." "--mcp-config=../mcp.json" '--settings={"promptCacheTtl":"5m"}' > ../out_$name.json 2>../err_$name.txt; rec $name sonnet; }
step 10a_ttl5m_setting
sleep 20
step 10b_ttl5m_control
sleep 400
step 11_after_400s_break
step 12_control_after_break
echo FINISHED > ../break.log
