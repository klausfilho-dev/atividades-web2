import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import { extname } from 'path';

@Injectable()
export class StorageService {
  private client?: SupabaseClient;
  private readonly bucket = process.env.SUPABASE_BUCKET || 'anexos';

  // Cliente criado sob demanda: sem o .env a API sobe normalmente,
  // e só a rota de anexo responde 500 com uma mensagem clara.
  private get supabase(): SupabaseClient {
    if (!this.client) {
      const url = process.env.SUPABASE_URL;
      const key = process.env.SUPABASE_SERVICE_KEY;
      if (!url || !key) {
        throw new InternalServerErrorException(
          'Supabase não configurado: defina SUPABASE_URL e SUPABASE_SERVICE_KEY no .env',
        );
      }
      this.client = createClient(url, key);
    }
    return this.client;
  }

  async enviar(arquivo: Express.Multer.File): Promise<string> {
    // Nome aleatório: não confiamos no nome original do arquivo.
    const caminho = `tarefas/${randomUUID()}${extname(arquivo.originalname).toLowerCase()}`;

    const { error } = await this.supabase.storage
      .from(this.bucket)
      .upload(caminho, arquivo.buffer, { contentType: arquivo.mimetype });
    if (error) throw new InternalServerErrorException(error.message);

    // Bucket público: a URL abre direto no navegador.
    const { data } = this.supabase.storage.from(this.bucket).getPublicUrl(caminho);
    return data.publicUrl;
  }
}
