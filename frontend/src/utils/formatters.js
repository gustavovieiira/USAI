export function currency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value || 0));
}

export function formatDateBR(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC"
    }).format(date);
  }

  if (typeof value === "string" && value.includes("-")) {
    const [year, month, day] = value.slice(0, 10).split("-");

    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
  }

  return value;
}

export function formatDateRangeBR(startDate, endDate) {
  return `${formatDateBR(startDate)} ate ${formatDateBR(endDate)}`;
}

export function initials(name) {
  if (!name) return "CR";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function sameId(a, b) {
  return Number(a) === Number(b);
}

export function normalizeThread(thread) {
  return {
    ...thread,
    id: Number(thread.id),
    itemId: thread.itemId == null ? null : Number(thread.itemId),
    ownerId: Number(thread.ownerId),
    requesterId: Number(thread.requesterId),
    unreadCount: Number(thread.unreadCount || 0),
    lastMessage: thread.lastMessage || "Conversa iniciada"
  };
}

export function normalizeMessage(message) {
  const senderId = Number(message.senderId ?? message.authorId);

  return {
    ...message,
    id: Number(message.id),
    threadId: Number(message.threadId),
    senderId,
    authorId: senderId
  };
}

export function badgeClass(status) {
  if (status === "active") return "badge-purple";
  if (["available", "approved", "completed", "paid", "pickup_pending"].includes(status)) return "badge-green";
  if (["requested", "pending"].includes(status)) return "badge-orange";
  return "badge-blue";
}

export function rentalLabel(status) {
  return {
    requested: "Aguardando",
    approved: "Aprovado",
    paid: "Pago",
    pickup_pending: "Aguardando retirada",
    active: "Em uso",
    completed: "Concluido",
    rejected: "Recusado",
    cancelled: "Cancelado"
  }[status] || status;
}

export function itemStatusLabel(status) {
  return {
    available: "Disponivel",
    unavailable: "Indisponivel",
    rented: "Alugado",
    maintenance: "Em manutencao"
  }[status] || status;
}

export function userRoleLabel(role) {
  return role === "platform_admin"
    ? "Financeiro USAI"
    : role === "manager"
    ? "Gestor auxiliar"
    : role === "admin"
      ? "Administrador"
      : "Morador";
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Nao foi possivel carregar a imagem."));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFile(
  file,
  {
    maxWidth = 960,
    maxHeight = 960,
    quality = 0.62,
    minQuality = 0.35,
    maxBytes = 180 * 1024
  } = {}
) {
  if (!(file instanceof File)) {
    throw new Error("Arquivo de imagem invalido.");
  }

  const source = await readFileAsDataUrl(file);

  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        resolve(source);
        return;
      }

      canvas.width = width;
      canvas.height = height;
      context.drawImage(image, 0, 0, width, height);

      let currentQuality = quality;
      let output = canvas.toDataURL("image/jpeg", currentQuality);
      let attempts = 0;

      while (output.length > maxBytes * 1.37 && currentQuality > minQuality && attempts < 6) {
        currentQuality = Math.max(minQuality, Number((currentQuality - 0.07).toFixed(2)));
        output = canvas.toDataURL("image/jpeg", currentQuality);
        attempts += 1;
      }

      if (output.length > maxBytes * 1.37) {
        reject(new Error("A foto ficou muito pesada. Tente outra imagem ou uma captura menor."));
        return;
      }

      resolve(output);
    };

    image.onerror = () => reject(new Error("Nao foi possivel processar a imagem."));
    image.src = source;
  });
}

export function parseImageUrls(value) {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
      } catch (_error) {
        return [];
      }
    }

    return [trimmed];
  }

  return [];
}

export function serializeImageUrls(urls) {
  const cleanUrls = (urls || []).filter(Boolean).slice(0, 5);
  return cleanUrls.length ? JSON.stringify(cleanUrls) : "";
}

export function getPrimaryImage(value) {
  return parseImageUrls(value)[0] || "";
}
