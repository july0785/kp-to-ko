interface EndingRule {
    from: string;
    to: string;
    id?: string;
}
declare function restorePunctuation(text: string): string;
declare function restoreEndings(text: string, endings: readonly EndingRule[]): string;
declare function restoreDueum(text: string): string;

/** 띄여쓰기 보정 함수. core는 동기적이므로 외부(예: kiwi 플러그인)에서 동기 함수를 주입받는다. */
type SpacingFn = (text: string) => string;
interface ConverterOptions {
    /** 어두 두음법칙 복원 기본값 (리상→이상). 기본 true. */
    dueum?: boolean;
    /** 띄여쓰기 보정 함수(예: kp-to-ko/kiwi의 createKiwiSpacing 결과). 미주입 시 띄여쓰기 미변환. */
    spacing?: SpacingFn;
}
interface ConvertOptions {
    /** 이 호출에서 두음법칙 복원 끄기. */
    dueum?: boolean;
    /** 이 호출에서 띄여쓰기 보정 끄기. */
    spacing?: boolean;
}
/**
 * 조선어(문화어)→표준 한국어 변환기 생성 (동기, 경량 core).
 * 띄여쓰기 보정이 필요하면 `options.spacing`에 동기 함수를 주입한다(kp-to-ko/kiwi 참고).
 */
declare function createConverter(options?: ConverterOptions): (text: string, opts?: ConvertOptions) => string;

export { type ConvertOptions, type ConverterOptions, type EndingRule, type SpacingFn, createConverter, restoreDueum, restoreEndings, restorePunctuation };
