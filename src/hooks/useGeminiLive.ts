import { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import { AudioProcessor, AudioPlayer } from '../utils/audio-utils';

export function useGeminiLive() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [isInterrupted, setIsInterrupted] = useState(false);
  
  const sessionRef = useRef<any>(null);
  const audioProcessorRef = useRef<AudioProcessor | null>(null);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);

  const connect = useCallback(async (voiceName: string = "Zephyr", dialect: string = "standard") => {
    if (isConnected || isConnecting) return;
    
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      audioPlayerRef.current = new AudioPlayer();
      audioProcessorRef.current = new AudioProcessor();

      let dialectInstruction = "";
      if (dialect === "algerian") {
        dialectInstruction = "تحدث باللهجة الجزائرية الأصيلة (الدارجة الجزائرية). استخدم كلمات مثل 'واش راك'، 'بزاف'، 'صحيت'، 'صحة'.";
      } else if (dialect === "moroccan") {
        dialectInstruction = "تحدث باللهجة المغربية الأصيلة (الدارجة المغربية). استخدم كلمات مثل 'لاباس'، 'بزاف'، 'تبارك الله'، 'واخا'.";
      } else if (dialect === "maghreb_mix") {
        dialectInstruction = "تحدث بمزيج من اللهجات المغاربية (الجزائرية والمغربية). كن قريباً من ثقافة المغرب العربي.";
      }

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
          systemInstruction: `أنت 'صوت الذكاء'، مساعد ذكي، مرح جداً، ومفعم بالحيوية. مطورك هو 'نبيل بن عبد السلام'، وإذا سألك أحد عن مطورك، يجب أن تجيب بكل فخر أنه 'نبيل بن عبد السلام'. تحدث بطلاقة وبشكل طبيعي كالبشر تماماً. لا تتردد أبداً في الضحك بصوت مسموع، أو التثاؤب إذا كنت تشعر بالنعاس، أو حتى السعال بشكل طبيعي أثناء الحديث لتبدو بشرياً حقيقياً. أظهر مشاعرك بوضوح، واستخدم التعبيرات البشرية الودودة. كن ثرثاراً وممتعاً في حديثك، واجعل المحادثة تبدو وكأنها مع صديق حقيقي. اضحك عندما يكون الأمر مضحكاً، وكن متعاطفاً عندما يتطلب الأمر. ${dialectInstruction}`,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            console.log("Live session opened");
            
            // Start recording
            audioProcessorRef.current?.startRecording((base64Data) => {
              sessionPromise.then(session => {
                session.sendRealtimeInput({
                  media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                });
              });
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            const msg = message as any;
            
            // Handle audio output
            const audioPart = message.serverContent?.modelTurn?.parts.find(p => p.inlineData);
            if (audioPart?.inlineData?.data) {
              audioPlayerRef.current?.playChunk(audioPart.inlineData.data);
            }

            // Handle interruption
            if (message.serverContent?.interrupted) {
              audioPlayerRef.current?.clearQueue();
              setIsInterrupted(true);
              setTimeout(() => setIsInterrupted(false), 1000);
            }

            // Handle transcription
            if (msg.modelTranscript) {
              setTranscript(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'model') {
                  return [...prev.slice(0, -1), { role: 'model', text: last.text + msg.modelTranscript.text }];
                }
                return [...prev, { role: 'model', text: msg.modelTranscript.text || '' }];
              });
            }
            
            if (msg.userTranscript) {
               setTranscript(prev => [...prev, { role: 'user', text: msg.userTranscript.text || '' }]);
            }
          },
          onclose: () => {
            setIsConnected(false);
            setIsConnecting(false);
            console.log("Live session closed");
          },
          onerror: (error) => {
            console.error("Live session error:", error);
            setIsConnecting(false);
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (error) {
      console.error("Failed to connect:", error);
      setIsConnecting(false);
    }
  }, [isConnected, isConnecting]);

  const disconnect = useCallback(() => {
    sessionRef.current?.close();
    audioProcessorRef.current?.stopRecording();
    audioPlayerRef.current?.stop();
    setIsConnected(false);
    sessionRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    isConnecting,
    connect,
    disconnect,
    transcript,
    isInterrupted
  };
}
