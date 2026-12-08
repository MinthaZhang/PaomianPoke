/** 内联 SVG 注入器：所有美术都来自 JSON 配置里的 svgContent 字段 */
export function Svg({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** 花色图标是裸 path 片段，需要包一层 svg（100×100 坐标系） */
export function SuitIcon({
  svg,
  className,
  wrapViewBox = true,
}: {
  svg: string;
  className?: string;
  wrapViewBox?: boolean;
}) {
  if (!wrapViewBox) return <Svg html={svg} className={className} />;
  return (
    <div className={className}>
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <g dangerouslySetInnerHTML={{ __html: svg }} />
      </svg>
    </div>
  );
}
