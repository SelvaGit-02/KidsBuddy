import { GoogleGenAI } from '@google/genai';

class GeminiService {
  private getClient(customKey?: string): GoogleGenAI | null {
    // Check custom key passed in, or environment variable
    const apiKey = customKey || ((import.meta as any).env?.VITE_GEMINI_API_KEY as string) || '';
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  }

  // Interactive Live Chat with RoboBuddy Persona
  public async chatWithBuddy(
    userText: string,
    options: {
      kidName: string;
      apiKey?: string;
      chatHistory?: { role: 'user' | 'model'; parts: { text: string }[] }[];
    }
  ): Promise<string> {
    const client = this.getClient(options.apiKey);

    if (!client) {
      // Friendly, smart offline responses if API key isn't added yet
      return this.getOfflineKidResponse(userText, options.kidName);
    }

    try {
      const systemInstruction = `You are RoboBuddy, a super friendly, cheerful, humorous, and supportive robot companion for children.
The child's name is ${options.kidName}.
Your tone is encouraging, animated, fun, and easy to understand for kids (ages 4-12).
Rules:
- Keep answers concise (2-4 sentences max), punchy, and engaging!
- Use cute robot sounds occasionally like *Beep Boop!* or *Whirrr!*
- Encourage healthy habits (drinking water, brushing teeth, cleaning up, reading, being kind).
- If they ask for a joke, tell an innocent kid-friendly joke.
- If they ask why they should do a chore, explain the fun superhero benefit.
- Never use complicated jargon. Be warm, enthusiastic, and loving.`;

      // Use Interactions API or standard model generateContent with current model
      const response = await client.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: systemInstruction,
        input: userText
      });

      if (response && response.output_text) {
        return response.output_text.trim();
      }
      return `*Beep Boop!* You got it, ${options.kidName}! You're doing amazing! Let's keep powering up! 🚀`;
    } catch (err: unknown) {
      console.warn('Gemini chat error, falling back:', err);
      return this.getOfflineKidResponse(userText, options.kidName);
    }
  }

  // Creative custom voice reminder generator
  public async generateCreativeReminder(
    taskTitle: string,
    kidName: string,
    apiKey?: string,
    theme: 'superhero' | 'space' | 'animal' | 'funny' = 'superhero'
  ): Promise<string> {
    const client = this.getClient(apiKey);
    if (!client) {
      return this.getDefaultVoicePrompt(taskTitle, kidName, theme);
    }

    try {
      const prompt = `Write a short, exciting 1-2 sentence voice reminder prompt for a child named ${kidName}.
Task: "${taskTitle}".
Theme: ${theme}.
Style: Spoken out loud by a lively friendly companion robot.
Make it inspiring and urgent in a fun way! Do NOT include stage directions like [sound of beeps], just text that sounds great when read by Text-to-Speech.`;

      const response = await client.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt
      });

      if (response && response.output_text) {
        return response.output_text.replace(/["\n]/g, ' ').trim();
      }
      return this.getDefaultVoicePrompt(taskTitle, kidName, theme);
    } catch {
      return this.getDefaultVoicePrompt(taskTitle, kidName, theme);
    }
  }

  // Generates a celebration cheer when task is finished
  public async generateCheer(
    taskTitle: string,
    kidName: string,
    apiKey?: string
  ): Promise<string> {
    const client = this.getClient(apiKey);
    if (!client) {
      const cheers = [
        `Woohoo! Awesome job ${kidName}! You finished "${taskTitle}"! You earned super stars!`,
        `High five ${kidName}! Task completed like a champion! Star power unlocked!`,
        `Beep Boop! Mission "${taskTitle}" accomplished! You are unstoppable, ${kidName}!`
      ];
      return cheers[Math.floor(Math.random() * cheers.length)];
    }

    try {
      const prompt = `The kid ${kidName} just clicked the FINISH button for the task: "${taskTitle}".
Give them a quick, super joyful 1-sentence robot victory cheer! Do not use stage directions.`;

      const response = await client.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt
      });

      return response.output_text?.trim() || `Spectacular job ${kidName}! Mission completed!`;
    } catch {
      return `Woohoo! Awesome job ${kidName}! Task finished!`;
    }
  }

  private getDefaultVoicePrompt(task: string, name: string, theme: string): string {
    if (theme === 'superhero') {
      return `Attention superhero ${name}! Power level alert: time to ${task.toLowerCase()} right now!`;
    } else if (theme === 'space') {
      return `Ground control to astronaut ${name}! Mission commander requests you to ${task.toLowerCase()}!`;
    } else if (theme === 'funny') {
      return `Beep boop bananas! Calling ${name}! Don't make the tickle monster come find you, time to ${task.toLowerCase()}!`;
    }
    return `Hey ${name}! It is time to ${task.toLowerCase()}! Let's get it done and grab your stars!`;
  }

  private getOfflineKidResponse(text: string, name: string): string {
    const lower = text.toLowerCase();
    if (lower.includes('water')) {
      return `*Beep Boop!* Drinking water gives you super energy, ${name}! Your brain is 75% water, so every sip makes you faster and smarter! 💧`;
    }
    if (lower.includes('teeth') || lower.includes('brush')) {
      return `Sparkle power! Brushing teeth for 2 minutes blasts away sneaky sugar bugs and gives you a movie star smile! 🪥✨`;
    }
    if (lower.includes('joke')) {
      const jokes = [
        `Why did the robot go on vacation? To recharge his batteries! *Beep boop haha!* 🤖`,
        `What do you call a sleeping dinosaur? A dino-snore! 🦖💤`,
        `Why do birds fly south for winter? Because it's too far to walk! 🐦😂`
      ];
      return jokes[Math.floor(Math.random() * jokes.length)];
    }
    if (lower.includes('story')) {
      return `Once upon a time in Star Galaxy, a brave explorer named ${name} and their robot buddy built a spaceship powered by completed chores and lots of smiles! 🚀⭐`;
    }
    return `*Beep Boop!* That's awesome, ${name}! I'm RoboBuddy, your trusty task helper! Remember, finishing your tasks makes you stronger every day! What mission are we doing next? 🌟`;
  }
}

export const geminiService = new GeminiService();
