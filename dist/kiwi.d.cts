interface KiwiSpacingOptions {
    /**
     * Kiwi 모델 디렉터리. bab2min/Kiwi 릴리스의 kiwi_model_*_base.tgz 를 푼 경로.
     * 미지정 시 환경변수 KP_TO_KO_KIWI_MODEL_DIR 사용.
     */
    modelDir?: string;
}
type SpacingFn = (text: string) => string;
/**
 * Kiwi 토큰 기반 띄여쓰기 보정 함수 생성.
 * 의존명사(NNB: 수/것/때/줄 등) 앞에 공백을 넣어 표준 띄여쓰기로 복원한다.
 */
declare function createKiwiSpacing(options?: KiwiSpacingOptions): Promise<SpacingFn>;

export { type KiwiSpacingOptions, type SpacingFn, createKiwiSpacing };
