import {
  Component,
  ElementRef,
  ViewChild,
  afterNextRender,
  signal,
  computed,
  OnDestroy,
  inject,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ChatMessage } from '../interfaces/chat-message';
import { ChatService } from '../services/chat/chat.service';
@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class ChatComponent implements OnDestroy {

  @ViewChild('messagesContainer')
  private messagesContainer?: ElementRef<HTMLDivElement>;

  @ViewChild('messageInput')
  private messageInput?: ElementRef<HTMLInputElement>;
  private nextId = 5;
  private replyTimer?: ReturnType<typeof setTimeout>;

  protected readonly draft = signal('');
  protected readonly isBotTyping = signal(false);
  protected readonly interactionMode = signal(false);
  protected readonly interactionId = signal<string | null>(null);
  error = signal<string | null>(null);
  private chatService = inject(ChatService)

  protected readonly canSend = computed(
    () => this.draft().trim().length > 0 && !this.isBotTyping()
  );

  protected readonly messages = signal<ChatMessage[]>([
    {
      id: 1,
      sender: 'user',
      text: 'hi',
      timestamp: new Date(),
      modelName: ""
    },
    {
      id: 2,
      sender: 'bot',
      text: 'I am a bot, and this is a simulated response.',
      timestamp: new Date(),
      modelName: ""
    },
    {
      id: 3,
      sender: 'user',
      text: 'hi',
      timestamp: new Date(),
      modelName: ""
    },
    {
      id: 4,
      sender: 'bot',
      text: 'I am a bot, and this is a simulated response.',
      timestamp: new Date(),
      modelName: ""
    },
  ]);

  constructor() {
    afterNextRender(() => {
      if (this.messages().length > 0) {
        this.scrollToBottom();
      }
    });
  }

  protected async sendMessage(): Promise<void> {
    const text = this.draft().trim();
    if (!text || this.isBotTyping()) {
      return;
    }

    const newMesage: ChatMessage = {
      id: Date.now(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    }

    const history = this.messages();
    this.messages.update((list) => [
      ...list,
      newMesage
    ]);

    this.draft.set('');
    this.error.set(null);
    this.isBotTyping.set(true);
    this.scrollToBottom();

    const reply = await this.askLLM(newMesage, history);
    if (reply) {
      this.messages.update((list) => [...list, reply]);
      this.scrollToBottom();
    }
    this.focusInput();

    // this.messages.update((list) => [
    //   ...list,
    //   {
    //     id: this.nextId++,
    //     sender: 'user',
    //     text,
    //     timestamp: new Date(),
    //   },
    // ]);
    // this.draft.set('');
    // this.isBotTyping.set(true);
    // this.scrollToBottom();

    // this.replyTimer = setTimeout(() => {
    //   this.messages.update((list) => [
    //     ...list,
    //     {
    //       id: this.nextId++,
    //       sender: 'bot',
    //       text: 'I am a bot, and this is a simulated response.',
    //       timestamp: new Date(),
    //     },
    //   ]);
    //   this.isBotTyping.set(false);
    //   this.scrollToBottom();
    //   this.messageInput?.nativeElement.focus();
    // }, 1500);
  }

  protected onEnterPress(event: Event): void {
    event.preventDefault();
    this.sendMessage();
  }

  protected onInteractionModeChange(enabled: boolean): void {
    this.interactionMode.set(enabled);
    if (!enabled) {
      this.interactionId.set(null);
    }
  }

  protected clearChat(): void {
    if (this.replyTimer) {
      clearTimeout(this.replyTimer);
      this.replyTimer = undefined;
    }
    this.isBotTyping.set(false);
    this.interactionId.set(null);
    this.error.set(null);
    this.messages.set([
      {
        id: this.nextId++,
        sender: 'bot',
        text: 'Hello! I am Jarvis Bot. How can I assist you today?',
        timestamp: new Date(),
      },
    ]);
    this.scrollToBottom();
  }

  private focusInput(): void {
    setTimeout(() => {
      this.messageInput?.nativeElement.focus();
    }, 0);
  }

  private scrollToBottom(): void {
    requestAnimationFrame(() => {
      const container = this.messagesContainer?.nativeElement;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth',
        });
      }
    });
  }

  async askLLM(message: ChatMessage, history: ChatMessage[] = []): Promise<ChatMessage | null> {
    try {
      const useInteraction = this.interactionMode();
      if (!useInteraction) {
        this.interactionId.set(null);
      }
      const { reply, interactionId } = await this.chatService.sendMessageToLLM(
        message,
        useInteraction,
        this.interactionId(),
        history
      );
      if (useInteraction && interactionId) {
        this.interactionId.set(interactionId);
      }
      return {
        id: this.nextId++,
        sender: 'bot',
        text: reply,
        timestamp: new Date(),
      };
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        this.error.set(error.error?.message || error.message || `Request failed (${error.status})`);
      } else {
        this.error.set(error instanceof Error ? error.message : 'Something went wrong.');
      }
      return null;
    } finally {
      this.isBotTyping.set(false);
      this.scrollToBottom();
    }
  }

  ngOnDestroy(): void {
    if (this.replyTimer) {
      clearTimeout(this.replyTimer);
    }
  }
}
