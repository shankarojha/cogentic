import { inject, Injectable } from '@angular/core';
import { ChatMessage } from '../../interfaces/chat-message';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ChatService {

  private chatUrl = `${environment.serverUrl}/chat`;

  private http = inject(HttpClient)

  async sendMessageToLLM(message: ChatMessage): Promise<string> {
    try {

      const { reply } = await firstValueFrom(this.http.post<{ reply: string }>(`${this.chatUrl}/sendMessage`, { message }))
      return reply

    } catch (error) {
      throw error;
    }
  }
}
