import { NativeModules, NativeEventEmitter } from 'react-native';
import { perplexityVerify } from './perplexity';

const { VerificationBridge } = NativeModules;

/**
 * Bridge module that exposes perplexityVerify to Android native code
 */
class VerificationService {
    private emitter: NativeEventEmitter | null = null;

    constructor() {
        if (VerificationBridge) {
            this.emitter = new NativeEventEmitter(VerificationBridge);
            this.setupListeners();
        }
    }

    private setupListeners() {
        if (!this.emitter) return;

        // Listen for verification requests from Android
        this.emitter.addListener('VERIFY_REQUEST', async (data: { requestId: string, input: string, type: string }) => {
            try {
                console.log(`[VerificationBridge] Received request ${data.requestId}`);

                // Call the unified perplexityVerify function
                const result = await perplexityVerify(data.input);

                // Send result back to Android
                if (VerificationBridge && VerificationBridge.sendVerificationResult) {
                    VerificationBridge.sendVerificationResult(data.requestId, {
                        verdict: result.verdict,
                        confidence_score: result.confidence_score,
                        explanation: result.explanation,
                        sources: result.sources,
                        evidence_strength: result.evidence_score, // Mapped to evidence_strength for native if needed
                        source_reliability: result.source_score
                    });
                }
            } catch (error: any) {
                console.error('[VerificationBridge] Error:', error);

                // Send error result
                if (VerificationBridge && VerificationBridge.sendVerificationResult) {
                    VerificationBridge.sendVerificationResult(data.requestId, {
                        verdict: 'Unverified',
                        confidence_score: 0,
                        explanation: `Verification failed: ${error.message || 'Unknown error'}`,
                        sources: [],
                        evidence_strength: 0,
                        source_reliability: 0
                    });
                }
            }
        });
    }

    /**
     * Manually trigger verification (for testing or direct calls)
     */
    async verify(input: string) {
        return await perplexityVerify(input);
    }
}

export default new VerificationService();
