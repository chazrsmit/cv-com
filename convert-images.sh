
# shebang:
#!/bin/bash

find public/images -type d -name thumbnails -prune -o \
  -type f \( -iname "*.png" -o -iname "*.jpg" -o -iname "*.jpeg" \) -print0 |
while IFS= read -r -d '' file; do

    folder=$(dirname "$file")
    filename=$(basename "$file")
    name="${filename%.*}"

    # Create thumbnails folder
    mkdir -p "$folder/thumbnails"

    # Generate enlarged WebP
    ffmpeg -nostdin -y -hide_banner -loglevel error \
        -i "$file" \
        -vf "scale='min(1600,iw)':'min(1600,ih)':force_original_aspect_ratio=decrease" \
        -c:v libwebp \
        -quality 85 \
        -compression_level 6 \
        -frames:v 1 \
        "$folder/$name.webp" || exit 1

    # Generate thumbnail WebP
    ffmpeg -nostdin -y -hide_banner -loglevel error \
        -i "$file" \
        -vf "scale='min(200,iw)':'min(200,ih)':force_original_aspect_ratio=decrease" \
        -c:v libwebp \
        -quality 80 \
        -compression_level 6 \
        -frames:v 1 \
        "$folder/thumbnails/$name.webp" || exit 1

    echo "Converted: $file"

done
