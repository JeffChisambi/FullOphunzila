import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  ImageSourcePropType,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useColors } from '@/hooks/useColors';
import logoImage from '../../assets/images/ophunzila-logo.png';
import heroStudentImage from '../../assets/images/hero-student.png';

const { width } = Dimensions.get('window');
const illustrationWidth = Math.min(width - 48, 360);

type IconName = React.ComponentProps<typeof Feather>['name'];

type OnboardingStep = {
  eyebrow: string;
  title: string;
  description: string;
  icon: IconName;
  image?: ImageSourcePropType;
  accent: string;
};

const steps: OnboardingStep[] = [
  {
    eyebrow: 'WELCOME TO OPHUNZILA',
    title: 'Learn with confidence.',
    description:
      'Your focused space for MSCE preparation, built to make every study session count.',
    icon: 'book-open',
    image: heroStudentImage,
    accent: '#d4f0e2',
  },
  {
    eyebrow: 'YOUR LEARNING PATH',
    title: 'Everything you need, in one place.',
    description:
      'Explore guided lessons, practical experiments, and an AI tutor that helps you keep moving.',
    icon: 'compass',
    accent: '#e8f6ef',
  },
  {
    eyebrow: 'MAKE PROGRESS YOURS',
    title: 'Small steps. Big results.',
    description:
      'Track your progress, practise with quizzes, and learn alongside a community of students.',
    icon: 'trending-up',
    accent: '#d4f0e2',
  },
];

function LessonIllustration({ colors, step }: { colors: ReturnType<typeof useColors>; step: OnboardingStep }) {
  if (step.image) {
    return (
      <View style={[styles.heroFrame, { backgroundColor: step.accent }]}>
        <View style={styles.heroGlow} />
        <Image source={step.image} style={styles.studentImage} resizeMode="contain" />
        <View style={styles.floatingBadge}>
          <View style={[styles.badgeIcon, { backgroundColor: colors.primary }]}>
            <Feather name="check" size={14} color="#fff" strokeWidth={3} />
          </View>
          <View>
            <Text style={styles.badgeTitle}>Ready to learn</Text>
            <Text style={styles.badgeCaption}>Your journey starts here</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.illustration, { backgroundColor: step.accent }]}>
      <View style={styles.illustrationGlow} />
      <View style={styles.lessonCard}>
        <View style={styles.cardTopRow}>
          <View style={[styles.smallIcon, { backgroundColor: '#e8f6ef' }]}>
            <Feather name={step.icon} size={19} color={colors.primary} />
          </View>
          <View style={styles.cardLines}>
            <View style={[styles.line, styles.lineLong]} />
            <View style={[styles.line, styles.lineShort]} />
          </View>
          <Feather name="more-horizontal" size={20} color="#a6b7ad" />
        </View>
        <View style={styles.subjectRow}>
          <View style={[styles.subjectDot, { backgroundColor: colors.primary }]} />
          <Text style={styles.subjectText}>{step.icon === 'compass' ? 'Explore your subjects' : 'Your weekly progress'}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: step.icon === 'compass' ? '62%' : '76%' }]} />
        </View>
        <View style={styles.miniStats}>
          <View style={styles.statPill}><Feather name="check-circle" size={14} color={colors.primary} /><Text style={styles.statText}>12 lessons</Text></View>
          <View style={styles.statPill}><Feather name="clock" size={14} color="#799185" /><Text style={styles.statText}>This week</Text></View>
        </View>
      </View>
      <View style={[styles.orbit, styles.orbitOne]} />
      <View style={[styles.orbit, styles.orbitTwo]} />
      <View style={styles.starOne}><Feather name="star" size={18} color="#0c8b72" /></View>
      <View style={styles.starTwo}><Feather name="zap" size={15} color="#16a064" /></View>
    </View>
  );
}

function BrandMark() {
  return (
    <View style={styles.brand}>
      <Image source={logoImage} style={styles.logo} resizeMode="contain" />
    </View>
  );
}

export default function OnboardingScreen() {
  const colors = useColors();
  const [currentStep, setCurrentStep] = useState(0);
  const [started, setStarted] = useState(false);
  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  const progressLabel = useMemo(() => `${currentStep + 1} of ${steps.length}`, [currentStep]);

  const next = () => {
    if (isLast) {
      setStarted(true);
      return;
    }
    setCurrentStep((value) => value + 1);
  };

  if (started) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <StatusBar style="dark" />
        <View style={styles.complete}>
          <BrandMark />
          <View style={[styles.completeIcon, { backgroundColor: colors.primary }]}>
            <Feather name="check" size={42} color="#fff" strokeWidth={2.5} />
          </View>
          <Text style={[styles.completeTitle, { color: colors.foreground }]}>You’re all set.</Text>
          <Text style={[styles.completeDescription, { color: colors.mutedForeground }]}>
            Your MSCE learning journey is ready when you are.
          </Text>
          <Pressable style={[styles.primaryButton, { backgroundColor: colors.primary }]} onPress={() => setStarted(false)}>
            <Text style={styles.primaryButtonText}>Explore again</Text>
            <Feather name="arrow-right" size={18} color="#fff" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <BrandMark />
          <Pressable onPress={() => setStarted(true)} hitSlop={12}>
            <Text style={[styles.skip, { color: colors.mutedForeground }]}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: colors.primary }]}>{progressLabel}</Text>
          <View style={styles.progressTrackTop}>
            <View style={[styles.progressFillTop, { backgroundColor: colors.primary, width: `${((currentStep + 1) / steps.length) * 100}%` }]} />
          </View>
        </View>

        <LessonIllustration colors={colors} step={step} />

        <View style={styles.copy}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>{step.eyebrow}</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>{step.title}</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{step.description}</Text>
        </View>

        <View style={styles.dots}>
          {steps.map((_, index) => (
            <Pressable key={index} onPress={() => setCurrentStep(index)} hitSlop={10}>
              <View style={[styles.dot, { backgroundColor: index === currentStep ? colors.primary : '#cfe0d5', width: index === currentStep ? 26 : 8 }]} />
            </Pressable>
          ))}
        </View>

        <Pressable style={[styles.primaryButton, { backgroundColor: colors.primary }]} onPress={next}>
          <Text style={styles.primaryButtonText}>{isLast ? 'Get started' : 'Continue'}</Text>
          <Feather name="arrow-right" size={18} color="#fff" />
        </Pressable>

        {currentStep > 0 && (
          <Pressable style={styles.backButton} onPress={() => setCurrentStep((value) => value - 1)}>
            <Feather name="arrow-left" size={16} color={colors.mutedForeground} />
            <Text style={[styles.backText, { color: colors.mutedForeground }]}>Back</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 64 },
  brand: { alignItems: 'flex-start', justifyContent: 'center' },
  logo: { width: 128, height: 28 },
  skip: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  progressHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, marginBottom: 20 },
  progressLabel: { fontFamily: 'Inter_700Bold', fontSize: 11, letterSpacing: 0.8 },
  progressTrackTop: { flex: 1, height: 4, borderRadius: 99, backgroundColor: '#e8eee9', overflow: 'hidden' },
  progressFillTop: { height: '100%', borderRadius: 99 },
  heroFrame: { width: illustrationWidth, height: illustrationWidth * 0.93, borderRadius: 32, alignSelf: 'center', overflow: 'hidden', position: 'relative', marginBottom: 30 },
  heroGlow: { position: 'absolute', width: 230, height: 230, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.52)', top: 12, left: illustrationWidth / 2 - 115 },
  studentImage: { width: '100%', height: '100%', position: 'absolute', bottom: -22 },
  floatingBadge: { position: 'absolute', left: 16, bottom: 16, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 9, shadowColor: '#0d6644', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 4 },
  badgeIcon: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  badgeTitle: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#1d222b' },
  badgeCaption: { fontFamily: 'Inter_400Regular', fontSize: 9, color: '#66706a', marginTop: 2 },
  illustration: { width: illustrationWidth, height: illustrationWidth * 0.93, borderRadius: 32, alignSelf: 'center', overflow: 'hidden', position: 'relative', justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  illustrationGlow: { position: 'absolute', width: 220, height: 220, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.55)', top: -55, right: -30 },
  lessonCard: { width: illustrationWidth * 0.66, minHeight: 190, backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#065f46', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8, transform: [{ rotate: '-4deg' }], zIndex: 2 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  smallIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardLines: { flex: 1, gap: 6 },
  line: { height: 6, borderRadius: 4, backgroundColor: '#c7f7dc' },
  lineLong: { width: '86%' },
  lineShort: { width: '54%' },
  subjectRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 25 },
  subjectDot: { width: 9, height: 9, borderRadius: 5 },
  subjectText: { fontFamily: 'Inter_600SemiBold', color: '#1d222b', fontSize: 11 },
  progressTrack: { height: 9, borderRadius: 5, backgroundColor: '#e8f6ef', marginTop: 14, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  miniStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 19 },
  statPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontFamily: 'Inter_500Medium', color: '#799185', fontSize: 9 },
  orbit: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(22,160,100,0.18)', borderRadius: 999 },
  orbitOne: { width: 270, height: 110, transform: [{ rotate: '-22deg' }] },
  orbitTwo: { width: 320, height: 150, transform: [{ rotate: '18deg' }] },
  starOne: { position: 'absolute', top: 38, left: 34 },
  starTwo: { position: 'absolute', bottom: 42, right: 37 },
  copy: { alignItems: 'center', paddingHorizontal: 8 },
  eyebrow: { fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 1.4, marginBottom: 11 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 30, lineHeight: 36, textAlign: 'center', letterSpacing: -0.8 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: 13, maxWidth: 325 },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 23, marginBottom: 22 },
  dot: { height: 8, borderRadius: 99 },
  primaryButton: { height: 54, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, shadowColor: '#0d6644', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  primaryButtonText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 15 },
  backButton: { height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  backText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  complete: { flex: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 24 },
  completeIcon: { width: 92, height: 92, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginTop: 150, marginBottom: 28, shadowColor: '#0d6644', shadowOpacity: 0.2, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  completeTitle: { fontFamily: 'Inter_700Bold', fontSize: 30, letterSpacing: -0.8 },
  completeDescription: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: 12, maxWidth: 285, marginBottom: 30 },
});