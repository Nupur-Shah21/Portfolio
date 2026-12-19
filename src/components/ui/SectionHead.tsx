interface SectionHeadProps {
  badge: string;
  titleId: string;
  titleLine1: string;
  titleLine2Before?: string;
  scriptWord: string;
  lede: string;
  includeInnerRails?: boolean;
}

export function SectionHead({
  badge,
  titleId,
  titleLine1,
  titleLine2Before,
  scriptWord,
  lede,
  includeInnerRails = false,
}: SectionHeadProps) {
  return (
    <div className="sx__row sx__head">
      {includeInnerRails && (
        <>
          <i className="vl vl--b" data-draw="y" data-g="head" aria-hidden="true" style={{ top: 0, bottom: 0 }} />
          <i className="vl vl--c" data-draw="y" data-g="head" aria-hidden="true" style={{ top: 0, bottom: 0 }} />
        </>
      )}
      <div className="sx__head-l">
        <span className="badge" data-reveal="">
          {badge}
        </span>
        <h2 className="sx__title" id={titleId}>
          <span className="t1" data-reveal="">
            {titleLine1}
          </span>
          <span className="t2">
            {titleLine2Before && (
              <>
                <span className="t3" data-reveal="">
                  {titleLine2Before}
                </span>{' '}
              </>
            )}
            <span className="script" data-reveal="">
              {scriptWord}
            </span>
          </span>
        </h2>
      </div>
      <div className="sx__head-r">
        <p className="lede" data-reveal="">
          {lede}
        </p>
      </div>
      <i className="hl" data-draw="x" data-g="head" aria-hidden="true" />
    </div>
  );
}
