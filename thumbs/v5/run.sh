#!/bin/bash
cd "$(dirname "$0")"
while IFS='|' read -r id a pa b pb; do
  [ -f "raw/$id.png" ] && continue
  ./gen.sh "$id" "$pa" "$pb" || ./gen.sh "$id" "$pa" "$pb"
done < pairs.txt
echo 完了
