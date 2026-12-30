// A photo in a Journal post: WebP with a JPEG fallback, loaded lazily since
// photos sit below the fold. Pass the file name without its extension.
export default function PostPhoto({ name, width, height, alt }) {
  return (
    <figure className="post-photo">
      <picture>
        <source srcSet={`/photos/${name}.webp`} type="image/webp" />
        <img src={`/photos/${name}.jpg`} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      </picture>
    </figure>
  )
}
