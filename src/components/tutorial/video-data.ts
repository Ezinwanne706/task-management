export interface TutorialVideo {
  id: string;
  title: string;
  src: string; 
  description: string;
}

export const TUTORIALS: Record<string, TutorialVideo> = {
  onboarding: {
    id: 'onboarding',
    title: 'ProTrack Tutorial',
    src: '/Protrack executive tutorial.mp4', 
    description: 'A complete walkthrough of your new productivity workspace. Learn how to navigate through projects, team leads and track tasks.'
  },
};