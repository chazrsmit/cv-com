
#!/bin/bash

find public/images -type d -name thumbnails -prune -o \
  -type f -iname "*.webp" -print0 |
while IFS= read -r -d '' file; do

    folder=$(dirname "$file")
    filename=$(basename "$file")

    mkdir -p "$folder/thumbnails"

    output="$folder/thumbnails/$filename"

    # Skip if the thumbnail already exists
    if [ -f "$output" ]; then
        continue
    fi

    # Generate the missing thumbnail
    ffmpeg -nostdin -hide_banner -loglevel error \
        -i "$file" \
        -vf "scale='min(200,iw)':'min(200,ih)':force_original_aspect_ratio=decrease" \
        -c:v libwebp \
        -quality 80 \
        -compression_level 6 \
        -frames:v 1 \
        "$output" || exit 1

    echo "Thumbnail created: $output"

done
