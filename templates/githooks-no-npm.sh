
# Projekt bez Node i npm: żadnego package.json ani importów npm: i node: w plikach do commita
git ls-files --cached --error-unmatch package.json >/dev/null 2>&1 &&
	stop "Remove package.json: this project does not use npm." "Usuń package.json: ten projekt nie używa npm."
git grep --cached -nE "[\"'](npm|node):" -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mts' '*.json' '*.jsonc' ':!types/' ':!vendor/' &&
	stop "Imports listed above use npm: or node:." "Importy wypisane wyżej używają npm: albo node:."
exit 0
