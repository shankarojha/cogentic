import { inject, Injectable } from '@angular/core';
import { ChatMessage } from '../../interfaces/chat-message';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ChatApiResponse {
  reply: string;
  interactionId?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private chatUrl = `${environment.serverUrl}/chat`;
  private http = inject(HttpClient);

  async sendMessageToLLM(
    message: ChatMessage,
    interactionMode = false,
    previousInteractionId?: string | null,
    history: ChatMessage[] = []
  ): Promise<ChatApiResponse> {
    return firstValueFrom(
      this.http.post<ChatApiResponse>(`${this.chatUrl}/sendMessage`, {
        message,
        interactionMode,
        ...(interactionMode && previousInteractionId && { previousInteractionId }),
        ...(!interactionMode && history.length > 0 && { history }),
      })
    );
  }
}
