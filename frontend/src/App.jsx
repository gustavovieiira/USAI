import { useEffect, useMemo, useRef, useState } from "react";
import AuthGatePage from "./pages/AuthGate.jsx";
import InicioPageView from "./pages/InicioPage.jsx";
import ExplorarPageView from "./pages/ExplorarPage.jsx";
import ChatsPageView from "./pages/ChatsPage.jsx";
import AnunciarPageView from "./pages/AnunciarPage.jsx";
import AlugueisPageView from "./pages/AlugueisPage.jsx";
import GestaoPageView from "./pages/GestaoPage.jsx";
import PerfilPageView from "./pages/PerfilPage.jsx";
import UsaiFinancePageView from "./pages/UsaiFinancePage.jsx";
import { API_URL, apiFetch, getResponseMessage, readJsonSafe } from "./services/api.js";
import {
  badgeClass,
  currency,
  formatDateBR,
  formatDateRangeBR,
  getPrimaryImage,
  initials,
  itemStatusLabel,
  normalizeMessage,
  normalizeThread,
  compressImageFile,
  parseImageUrls,
  rentalLabel,
  sameId,
  serializeImageUrls,
  userRoleLabel
} from "./utils/formatters.js";

const defaultCondominiums = [
  {
    id: 1,
    name: "Condominio Jardim das Palmeiras",
    slug: "jardim-das-palmeiras",
    city: "Sao Paulo",
    state: "SP"
  }
];
const pageMeta = {
  inicio: ["🏠", "Inicio"],
  explorar: ["🔍", "Explorar"],
  chats: ["💬", "Chats"],
  anunciar: ["➕", "Anunciar"],
  alugueis: ["📋", "Alugueis"],
  gestao: ["🛡️", "Gestao"],
  perfil: ["👤", "Perfil"]
};

pageMeta.financeiro = ["💸", "Financeiro"];

pageMeta.financeiro = ["", "Financeiro"];

function BigButton({ icon, title, sub, onClick }) {
  return (
    <button className="big-btn" type="button" onClick={onClick}>
      <span className="bb-icon">{icon}</span>
      <div>
        <div className="bb-title">{title}</div>
        <div className="bb-sub">{sub}</div>
      </div>
      <span className="bb-arrow">›</span>
    </button>
  );
}

function RowButton({ icon, label, onClick }) {
  return (
    <button type="button" className="item-row row-button" onClick={onClick}>
      <div className="item-emoji small">{icon}</div>
      <div className="item-info">
        <div className="item-name small">{label}</div>
      </div>
      <div className="bb-arrow">›</div>
    </button>
  );
}

function App() {
  const chatMessageListRef = useRef(null);
  const marketingCondominiumLabel = "Condominio - a definir";
  const [page, setPage] = useState("inicio");
  const [condominiums, setCondominiums] = useState(defaultCondominiums);
  const [categoriesData, setCategoriesData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Geral");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [items, setItems] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [managedUsers, setManagedUsers] = useState([]);
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [itemMessage, setItemMessage] = useState("");
  const [itemError, setItemError] = useState("");
  const [rentalMessage, setRentalMessage] = useState("");
  const [rentalError, setRentalError] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [adminError, setAdminError] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [rentalView, setRentalView] = useState("todos");
  const [adminComposerOpen, setAdminComposerOpen] = useState(false);
  const [editingManagedUserId, setEditingManagedUserId] = useState(null);
  const [adminSearchTerm, setAdminSearchTerm] = useState("");
  const [adminItemSearchTerm, setAdminItemSearchTerm] = useState("");
  const [chatThreads, setChatThreads] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [pendingChatThreadId, setPendingChatThreadId] = useState(null);
  const [chatDraft, setChatDraft] = useState("");
  const [chatSearchTerm, setChatSearchTerm] = useState("");
  const [chatRentalOpen, setChatRentalOpen] = useState(false);
  const [photoViewer, setPhotoViewer] = useState({
    open: false,
    title: "",
    images: [],
    index: 0
  });
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });
  const [itemForm, setItemForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    dailyPrice: "",
    depositAmount: "",
    status: "available",
    conditionNote: "",
    imageUrl: ""
  });
  const [adminUserForm, setAdminUserForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    apartment: "",
    role: "resident",
    status: "active"
  });
  const [rentalForms, setRentalForms] = useState({});
  const [financeSummary, setFinanceSummary] = useState({
    totalReceived: 0,
    platformRevenue: 0,
    ownerNetTotal: 0,
    amountInCustody: 0,
    pendingPayoutAmount: 0,
    pendingPayoutCount: 0,
    completedPayoutAmount: 0,
    completedPayoutCount: 0
  });
  const [financeEntries, setFinanceEntries] = useState([]);
  const [financeReport, setFinanceReport] = useState([]);
  const [financeMessage, setFinanceMessage] = useState("");
  const [financeError, setFinanceError] = useState("");

  const isManagement = ["admin", "manager"].includes(currentUser?.role);
  const isPlatformAdmin = currentUser?.role === "platform_admin";
  const visiblePages = useMemo(() => {
    if (isPlatformAdmin) {
      return ["financeiro", "perfil"];
    }

    const basePages = ["inicio", "explorar", "chats", "anunciar", "alugueis"];
    if (isManagement) basePages.push("gestao");
    basePages.push("perfil");
    return basePages;
  }, [isManagement, isPlatformAdmin]);
  const myItems = useMemo(
    () => items.filter((item) => sameId(item.ownerId, currentUser?.id)),
    [items, currentUser]
  );
  const myActiveRentals = useMemo(
    () => rentals.filter((r) => ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status)),
    [rentals]
  );
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "Geral" || item.category === selectedCategory;
      const matchesSearch =
        !searchTerm.trim() ||
        item.title?.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        item.ownerName?.toLowerCase().includes(searchTerm.trim().toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [items, searchTerm, selectedCategory]);
  const itemUsageMap = useMemo(() => {
    const activeUsageStatuses = ["paid", "pickup_pending", "active"];
    const nextMap = {};

    for (const rental of rentals) {
      if (!activeUsageStatuses.includes(rental.status)) continue;

      nextMap[Number(rental.itemId)] = {
        status: rental.status,
        endDate: rental.endDate,
        renterName: rental.renterName
      };
    }

    return nextMap;
  }, [rentals]);
  const earnings = useMemo(
    () =>
      rentals
        .filter((r) => sameId(r.ownerId, currentUser?.id) && r.status === "completed")
        .reduce((t, r) => t + (Number(r.totalAmount || 0) - Number(r.platformFee || 0)), 0),
      [rentals, currentUser]
  );
  const rentalDashboard = useMemo(() => {
    const asOwner = rentals.filter((r) => sameId(r.ownerId, currentUser?.id));
      const asRenter = rentals.filter((r) => sameId(r.renterId, currentUser?.id));

      return {
        pending: asOwner.filter((r) => r.status === "requested").length,
        active: rentals.filter((r) => ["pickup_pending", "active"].includes(r.status)).length,
        mineBorrowed: asRenter.filter((r) => ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status)).length,
        mineLent: asOwner.filter((r) => ["approved", "paid", "pickup_pending", "active"].includes(r.status)).length,
        completedValue: asOwner
          .filter((r) => r.status === "completed")
          .reduce((total, r) => total + (Number(r.totalAmount || 0) - Number(r.platformFee || 0)), 0)
    };
  }, [rentals, currentUser]);
  const rentalViewOptions = useMemo(
    () => [
        {
          key: "todos",
          label: "Todos",
          count: rentals.filter((r) => ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status)).length
        },
        {
          key: "recebidos",
          label: "Recebidos",
          count: rentals.filter(
            (r) => sameId(r.ownerId, currentUser?.id) && ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status)
          ).length
        },
        {
          key: "meus",
          label: "Meus pedidos",
          count: rentals.filter(
            (r) => sameId(r.renterId, currentUser?.id) && ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status)
          ).length
        },
        {
          key: "ativos",
          label: "Ativos",
          count: rentals.filter((r) => ["pickup_pending", "active"].includes(r.status)).length
        }
      ],
      [rentals, currentUser]
    );
  const filteredRentals = useMemo(() => {
    const inProgressRentals = rentals.filter((r) => ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status));

    if (rentalView === "recebidos") {
      return inProgressRentals.filter((r) => sameId(r.ownerId, currentUser?.id));
    }
    if (rentalView === "meus") {
      return inProgressRentals.filter((r) => sameId(r.renterId, currentUser?.id));
    }
      if (rentalView === "ativos") {
        return inProgressRentals.filter((r) => ["pickup_pending", "active"].includes(r.status));
      }
      return inProgressRentals;
    }, [rentals, rentalView, currentUser]);
  const profileMetrics = useMemo(() => {
    const myRentRequests = rentals.filter((r) => sameId(r.renterId, currentUser?.id));
    const myCompletedAsOwner = rentals.filter((r) => sameId(r.ownerId, currentUser?.id) && r.status === "completed");
    const myPendingActions = rentals.filter((r) => sameId(r.ownerId, currentUser?.id) && r.status === "requested");

      return {
        listedItems: myItems.length,
        rentedTimes: myCompletedAsOwner.length,
        activeRequests: myRentRequests.filter((r) => ["requested", "approved", "paid", "pickup_pending", "active"].includes(r.status)).length,
        pendingActions: myPendingActions.length,
        completedRevenue: myCompletedAsOwner.reduce(
          (total, rental) =>
            total + (Number(rental.totalAmount || 0) - Number(rental.platformFee || 0)),
          0
        )
      };
  }, [rentals, currentUser, myItems]);
  const unreadChatCount = useMemo(
    () =>
      chatThreads.reduce(
        (total, thread) => total + Number(thread.unreadCount || 0),
        0
      ),
    [chatThreads]
  );
  const selectedChat = useMemo(
    () => chatThreads.find((thread) => sameId(thread.id, selectedChatId)) || null,
    [chatThreads, selectedChatId]
  );
  const selectedChatItem = useMemo(
    () => items.find((item) => sameId(item.id, selectedChat?.itemId)) || null,
    [items, selectedChat]
  );
  const selectedChatRentalItems = useMemo(() => {
    if (!selectedChat || sameId(selectedChat.ownerId, currentUser?.id)) {
      return [];
    }

    return items.filter(
      (item) =>
        sameId(item.ownerId, selectedChat.ownerId) &&
        (item.status || "available") === "available"
    );
  }, [items, selectedChat, currentUser]);
  const filteredChatThreads = useMemo(() => {
    const term = chatSearchTerm.trim().toLowerCase();

    if (!term) {
      return chatThreads;
    }

    return chatThreads.filter((thread) => {
      const counterpartName =
        sameId(thread.ownerId, currentUser?.id) ? thread.requesterName : thread.ownerName;
      const counterpartApartment =
        sameId(thread.ownerId, currentUser?.id)
          ? thread.requesterApartment
          : thread.ownerApartment;

      return (
        counterpartName?.toLowerCase().includes(term) ||
        counterpartApartment?.toLowerCase().includes(term) ||
        thread.itemTitle?.toLowerCase().includes(term)
      );
    });
  }, [chatThreads, chatSearchTerm, currentUser]);
  const filteredManagedUsers = useMemo(() => {
    const term = adminSearchTerm.trim().toLowerCase();

    if (!term) {
      return managedUsers;
    }

    return managedUsers.filter((user) =>
      user.fullName?.toLowerCase().includes(term) ||
      user.apartment?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    );
  }, [managedUsers, adminSearchTerm]);
  const moderatedItems = useMemo(
    () => items.filter((item) => !sameId(item.ownerId, currentUser?.id)),
    [items, currentUser]
  );
  const filteredModeratedItems = useMemo(() => {
    const term = adminItemSearchTerm.trim().toLowerCase();

    if (!term) {
      return moderatedItems;
    }

    return moderatedItems.filter((item) =>
      item.title?.toLowerCase().includes(term) ||
      item.ownerName?.toLowerCase().includes(term) ||
      item.apartment?.toLowerCase().includes(term) ||
      item.category?.toLowerCase().includes(term)
    );
  }, [moderatedItems, adminItemSearchTerm]);
  const itemFormImages = useMemo(() => parseImageUrls(itemForm.imageUrl), [itemForm.imageUrl]);
  const categoryOptions = useMemo(
    () => [
      { id: "geral", name: "Geral", count: items.length },
      ...categoriesData.map((category) => ({
        id: String(category.id),
        name: category.name,
        count: items.filter((item) => item.category === category.name).length
      }))
    ],
    [categoriesData, items]
  );

  async function loadSession() {
    try {
      const response = await apiFetch("/auth/me");

      if (!response.ok) {
        setCurrentUser(null);
        setItems([]);
        setRentals([]);
        setManagedUsers([]);
        return;
      }

      const data = await readJsonSafe(response);
      setCurrentUser(data.user);
    } catch (_error) {
      setCurrentUser(null);
      setItems([]);
      setRentals([]);
      setManagedUsers([]);
    }
  }

  async function refreshReferenceData() {
    if (!currentUser) return;

    const [condominiumsResponse, categoriesResponse] = await Promise.all([
      apiFetch("/condominiums"),
      apiFetch("/categories")
    ]);

    if (condominiumsResponse.ok) {
      const data = await readJsonSafe(condominiumsResponse);
      if (Array.isArray(data) && data.length) {
        setCondominiums(data);
      }
    }

    if (categoriesResponse.ok) {
      const data = await readJsonSafe(categoriesResponse);
      setCategoriesData(Array.isArray(data) ? data : []);
    }
  }

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    function syncSession() {
      loadSession();
    }

    window.addEventListener("focus", syncSession);
    document.addEventListener("visibilitychange", syncSession);

    return () => {
      window.removeEventListener("focus", syncSession);
      document.removeEventListener("visibilitychange", syncSession);
    };
  }, []);

  useEffect(() => {
    setChatThreads([]);
    setChatMessages([]);
    setSelectedChatId(null);
    setPendingChatThreadId(null);
    setChatDraft("");
    setChatSearchTerm("");
    setChatRentalOpen(false);
  }, [currentUser?.id]);

  useEffect(() => {
    setChatRentalOpen(false);
  }, [selectedChatId]);

  useEffect(() => {
    if (!currentUser) return;
    refreshReferenceData();
    refreshProtectedData();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    fetchChatThreads();
    const intervalId = setInterval(fetchChatThreads, 5000);

    return () => clearInterval(intervalId);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || !selectedChatId) return;

    fetchChatMessages(selectedChatId);
    const intervalId = setInterval(() => fetchChatMessages(selectedChatId), 3000);

    return () => clearInterval(intervalId);
  }, [currentUser, selectedChatId]);

  useEffect(() => {
    if (!chatMessageListRef.current) return;

    chatMessageListRef.current.scrollTop = chatMessageListRef.current.scrollHeight;
  }, [chatMessages, selectedChatId]);

  useEffect(() => {
    if (!photoViewer.open) return;

    function handlePhotoViewerKeydown(event) {
      if (event.key === "Escape") {
        closePhotoViewer();
      }

      if (event.key === "ArrowRight") {
        movePhotoViewer(1);
      }

      if (event.key === "ArrowLeft") {
        movePhotoViewer(-1);
      }
    }

    window.addEventListener("keydown", handlePhotoViewerKeydown);

    return () => window.removeEventListener("keydown", handlePhotoViewerKeydown);
  }, [photoViewer.open, photoViewer.images.length, photoViewer.index]);

  useEffect(() => {
    if (pendingChatThreadId && chatThreads.some((thread) => sameId(thread.id, pendingChatThreadId))) {
      setSelectedChatId(pendingChatThreadId);
      setPendingChatThreadId(null);
      return;
    }

    if (pendingChatThreadId) {
      return;
    }

    if (selectedChatId && !chatThreads.some((thread) => sameId(thread.id, selectedChatId))) {
      setSelectedChatId(chatThreads[0]?.id || null);
      setChatDraft("");
    }
    if (!selectedChatId && chatThreads.length) {
      setSelectedChatId(chatThreads[0].id);
    }
  }, [selectedChatId, chatThreads, pendingChatThreadId]);

  async function refreshProtectedData(user = currentUser) {
    if (!user) return;

    if (user.role === "platform_admin") {
      const financeResponse = await apiFetch("/platform-finance/dashboard");
      const financeData = await readJsonSafe(financeResponse);

      if (!financeResponse.ok) {
        throw new Error(
          getResponseMessage(
            financeResponse,
            financeData,
            "Nao foi possivel carregar o painel financeiro da USAI."
          )
        );
      }

      setFinanceSummary(financeData?.summary || {});
      setFinanceEntries(financeData?.entries || []);
      setFinanceReport(financeData?.report || []);
      setItems([]);
      setRentals([]);
      setManagedUsers([]);
      return;
    }

    const requests = [
      apiFetch("/items"),
      apiFetch("/rentals")
    ];

    if (["admin", "manager"].includes(user.role)) {
      requests.push(apiFetch("/admin/users"));
    }

    const responses = await Promise.all(requests);
    const [itemsResponse, rentalsResponse, adminUsersResponse] = responses;

    setItems(itemsResponse?.ok ? (await readJsonSafe(itemsResponse)) || [] : []);
    setRentals(rentalsResponse?.ok ? (await readJsonSafe(rentalsResponse)) || [] : []);
    setManagedUsers(adminUsersResponse?.ok ? (await readJsonSafe(adminUsersResponse)) || [] : []);
    setFinanceEntries([]);
    setFinanceReport([]);
  }

  async function fetchChatThreads() {
    const response = await apiFetch("/chats/threads");

    if (!response.ok) {
      return [];
    }

    const data = ((await readJsonSafe(response)) || []).map(normalizeThread);
    setChatThreads(data);
    if (pendingChatThreadId) {
      const pendingThread = data.find((thread) => sameId(thread.id, pendingChatThreadId));
      if (pendingThread) {
        setSelectedChatId(pendingThread.id);
        setPendingChatThreadId(null);
      }
    }
    return data;
  }

  async function fetchChatMessages(threadId) {
    const response = await apiFetch(`/chats/threads/${threadId}/messages`);

    if (!response.ok) {
      return;
    }

    const data = ((await readJsonSafe(response)) || []).map(normalizeMessage);
    setChatMessages(data);
    await apiFetch(`/chats/threads/${threadId}/read`, { method: "PATCH" });
    await fetchChatThreads();
  }

  function onChange(setter) {
    return (event) =>
      setter((current) => ({
        ...current,
        [event.target.name]: event.target.value
      }));
  }

  function onRentalChange(formKey, field, value) {
    setRentalForms((current) => ({
      ...current,
      [formKey]: {
        ...current[formKey],
        [field]: value
      }
    }));
  }

  function openPhotoViewer(title, images, index = 0) {
    if (!Array.isArray(images) || !images.length) return;

    setPhotoViewer({
      open: true,
      title,
      images,
      index
    });
  }

  function closePhotoViewer() {
    setPhotoViewer({
      open: false,
      title: "",
      images: [],
      index: 0
    });
  }

  function movePhotoViewer(direction) {
    setPhotoViewer((current) => {
      if (!current.images.length) return current;

      const nextIndex =
        (current.index + direction + current.images.length) % current.images.length;

      return {
        ...current,
        index: nextIndex
      };
    });
  }

  function selectPhotoViewerIndex(index) {
    setPhotoViewer((current) => ({
      ...current,
      index
    }));
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");

    try {
      const response = await apiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm)
      });
      const data = await readJsonSafe(response);
      if (!response.ok) throw new Error(getResponseMessage(response, data, "Nao foi possivel entrar."));

      setCurrentUser(data.user);
      setAuthMessage("Login realizado com sucesso.");
      setPage(
        data.user.role === "platform_admin"
          ? "financeiro"
          : ["admin", "manager"].includes(data.user.role)
            ? "gestao"
            : "inicio"
      );
      await refreshProtectedData(data.user);
    } catch (error) {
      setAuthError(error.message);
    }
  }

  async function handleLogout() {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch (_error) {
      // no-op
    }

    setCurrentUser(null);
    setItems([]);
    setRentals([]);
    setManagedUsers([]);
    setChatThreads([]);
    setChatMessages([]);
    setSelectedChatId(null);
    setChatDraft("");
    setFinanceSummary({
      totalReceived: 0,
      platformRevenue: 0,
      ownerNetTotal: 0,
      amountInCustody: 0,
      pendingPayoutAmount: 0,
      pendingPayoutCount: 0,
      completedPayoutAmount: 0,
      completedPayoutCount: 0
    });
    setFinanceEntries([]);
    setFinanceReport([]);
    setFinanceMessage("");
    setFinanceError("");
    setPage("inicio");
    setAuthMessage("Sessao encerrada.");
  }

  async function handleMarkPayoutPaid(rentalId) {
    setFinanceMessage("");
    setFinanceError("");

    try {
      const response = await apiFetch(`/platform-finance/payouts/${rentalId}/pay`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({})
      });
      const data = await readJsonSafe(response);

      if (!response.ok) {
        throw new Error(
          getResponseMessage(response, data, "Nao foi possivel registrar o repasse.")
        );
      }

      setFinanceMessage("Repasse registrado com sucesso.");
      await refreshProtectedData();
    } catch (error) {
      setFinanceError(error.message);
    }
  }

  async function handleRejectPayout(rentalId) {
    setFinanceMessage("");
    setFinanceError("");

    try {
      const response = await apiFetch(`/platform-finance/payouts/${rentalId}/reject`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({})
      });
      const data = await readJsonSafe(response);

      if (!response.ok) {
        throw new Error(
          getResponseMessage(response, data, "Nao foi possivel negar a solicitacao de saque.")
        );
      }

      setFinanceMessage("Solicitacao de saque negada com sucesso.");
      await refreshProtectedData();
    } catch (error) {
      setFinanceError(error.message);
    }
  }

  async function handleFinanceRefresh() {
    setFinanceMessage("");
    setFinanceError("");

    try {
      await refreshProtectedData();
      setFinanceMessage("Painel financeiro atualizado com sucesso.");
    } catch (error) {
      setFinanceError(error.message || "Nao foi possivel atualizar o painel financeiro.");
    }
  }

  function clearFinanceMessage() {
    setFinanceMessage("");
  }

  function clearFinanceError() {
    setFinanceError("");
  }

  async function handleItemSubmit(event) {
    event.preventDefault();
    setItemError("");
    setItemMessage("");
    try {
      const response = await apiFetch(
        editingItemId ? `/items/${editingItemId}` : "/items",
        {
          method: editingItemId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(itemForm)
        }
      );
      const data = await readJsonSafe(response);
      if (!response.ok) throw new Error(getResponseMessage(response, data, "Nao foi possivel salvar o item."));

      setItemForm({
        title: "",
        description: "",
        categoryId: "",
        dailyPrice: "",
        depositAmount: "",
        status: "available",
        conditionNote: "",
        imageUrl: ""
      });
      setEditingItemId(null);
      setItemMessage(editingItemId ? "Item atualizado com sucesso." : "Item anunciado com sucesso.");
      await refreshProtectedData();
    } catch (error) {
      setItemError(error.message);
    }
  }

  function handleEditItem(item) {
    setEditingItemId(item.id);
    setItemForm({
      title: item.title || "",
      description: item.description || "",
      categoryId: item.categoryId ? String(item.categoryId) : "",
      dailyPrice: item.dailyPrice || "",
      depositAmount: item.depositAmount || "",
      status: item.status || "available",
      conditionNote: item.conditionNote || "",
      imageUrl: item.imageUrl || ""
    });
    setPage("anunciar");
  }

  function cancelEdit() {
    setEditingItemId(null);
    setItemForm({
      title: "",
      description: "",
      categoryId: "",
      dailyPrice: "",
      depositAmount: "",
      status: "available",
      conditionNote: "",
      imageUrl: ""
    });
  }

  async function handleDeleteItem(itemId) {
    setItemError("");
    setItemMessage("");
    const response = await apiFetch(`/items/${itemId}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      const data = await readJsonSafe(response);
      setItemError(getResponseMessage(response, data, "Nao foi possivel remover o item."));
      return;
    }

    if (editingItemId === itemId) cancelEdit();
    setItemMessage("Item removido com sucesso.");
    await refreshProtectedData();
  }

  async function handleItemImageChange(event) {
    const files = Array.from(event.target.files || []);

      if (!files.length) {
        return;
      }

      if (files.some((file) => !file.type.startsWith("image/"))) {
        setItemError("Selecione um arquivo de imagem valido.");
        event.target.value = "";
        return;
      }

    try {
      const remainingSlots = Math.max(0, 5 - itemFormImages.length);

      if (!remainingSlots) {
        throw new Error("Voce pode adicionar no maximo 5 fotos por anuncio.");
      }

      const filesToProcess = files.slice(0, remainingSlots);
      const nextImages = await Promise.all(filesToProcess.map((file) => compressImageFile(file)));
      const mergedImages = [...itemFormImages, ...nextImages];

      if (mergedImages.length > 5) throw new Error("Voce pode adicionar no maximo 5 fotos por anuncio.");

      setItemError("");
      setItemForm((current) => ({
        ...current,
        imageUrl: serializeImageUrls(mergedImages)
      }));
    } catch (error) {
      setItemError(error.message || "Nao foi possivel carregar a imagem.");
    } finally {
      event.target.value = "";
    }
  }

  function removeItemImage(indexToRemove) {
    const nextImages = itemFormImages.filter((_, index) => index !== indexToRemove);

    setItemForm((current) => ({
      ...current,
      imageUrl: serializeImageUrls(nextImages)
    }));
  }

  async function handleItemAvailabilityToggle(item, nextStatus) {
    setItemError("");
    setItemMessage("");

    try {
      const response = await apiFetch(`/items/${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: item.title,
          description: item.description,
          categoryId: item.categoryId ? String(item.categoryId) : "",
          dailyPrice: item.dailyPrice,
          depositAmount: item.depositAmount,
          status: nextStatus,
          conditionNote: item.conditionNote || "",
          imageUrl: item.imageUrl || ""
        })
      });
      const data = await readJsonSafe(response);

      if (!response.ok) {
        throw new Error(getResponseMessage(response, data, "Nao foi possivel atualizar a disponibilidade."));
      }

      setItemMessage(
        nextStatus === "available"
          ? "Item reativado para novas locacoes."
          : "Item marcado como indisponivel no momento."
      );
      await refreshProtectedData();
    } catch (error) {
      setItemError(error.message);
    }
  }

  async function handleRentalSubmit(event, formKey) {
    event.preventDefault();
    setRentalMessage("");
    setRentalError("");
    try {
      const form = rentalForms[formKey] || {};
      const itemId = Number(form.itemId || selectedChat?.itemId);

      if (!Number.isInteger(itemId)) {
        throw new Error("Escolha um item para solicitar a locacao.");
      }

      const response = await apiFetch("/rentals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          itemId,
          startDate: form.startDate,
          endDate: form.endDate,
          pickupNotes: form.pickupNotes
        })
      });
      const data = await readJsonSafe(response);
      if (!response.ok) throw new Error(getResponseMessage(response, data, "Nao foi possivel solicitar a locacao."));

      setRentalForms((current) => ({
        ...current,
        [formKey]: { itemId: "", startDate: "", endDate: "", pickupNotes: "" }
      }));
      setRentalMessage("Solicitacao de locacao enviada.");
      setRentalView("meus");
      setChatRentalOpen(false);
      await refreshProtectedData();
      setPage("alugueis");
    } catch (error) {
      setRentalError(error.message);
    }
  }

  async function handleRentalStatusChange(rentalId, status) {
    setRentalMessage("");
    setRentalError("");
    try {
      const response = await apiFetch(`/rentals/${rentalId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });
      const data = await readJsonSafe(response);
      if (!response.ok) throw new Error(getResponseMessage(response, data, "Nao foi possivel atualizar a locacao."));
      setRentalMessage(`Locacao atualizada para ${rentalLabel(data.status)}.`);
      await refreshProtectedData();
    } catch (error) {
      setRentalError(error.message);
    }
  }

  function handleRentalPaymentRequest(rental) {
    setRentalError("");
    handleRentalStatusChange(rental.id, "paid");
  }

  async function handleCreateManagedUser(event) {
    event.preventDefault();
    setAdminError("");
    setAdminMessage("");
      try {
        const isEditingManagedUser = Boolean(editingManagedUserId);
        const response = await apiFetch(isEditingManagedUser ? `/admin/users/${editingManagedUserId}` : "/admin/users", {
          method: isEditingManagedUser ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(adminUserForm)
        });
        const data = await readJsonSafe(response);
        if (!response.ok) throw new Error(getResponseMessage(response, data, isEditingManagedUser ? "Nao foi possivel atualizar o usuario." : "Nao foi possivel criar o usuario."));

      setAdminUserForm({
          fullName: "",
          email: "",
        password: "",
        phone: "",
          apartment: "",
          role: "resident",
          status: "active"
        });
        setEditingManagedUserId(null);
        setAdminMessage(isEditingManagedUser ? "Usuario atualizado com sucesso." : "Usuario criado com sucesso pelo painel do sindico.");
        setAdminComposerOpen(false);
        await refreshProtectedData();
      } catch (error) {
        setAdminError(error.message);
      }
  }

  async function handleManagedUserStatus(userId, status) {
    setAdminError("");
    setAdminMessage("");
    try {
      const response = await apiFetch(`/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });
      const data = await readJsonSafe(response);
      if (!response.ok) throw new Error(getResponseMessage(response, data, "Nao foi possivel atualizar o usuario."));

      setAdminMessage(`Usuario atualizado para ${data.status}.`);
      await refreshProtectedData();
    } catch (error) {
      setAdminError(error.message);
      }
    }

    function startEditingManagedUser(user) {
      setAdminError("");
      setAdminMessage("");
      setEditingManagedUserId(user.id);
      setAdminUserForm({
        fullName: user.fullName || "",
        email: user.email || "",
        password: "",
        phone: user.phone || "",
        apartment: user.apartment || "",
        role: user.role || "resident",
        status: user.status || "active"
      });
      setAdminComposerOpen(true);
    }

    function resetManagedUserComposer() {
      setEditingManagedUserId(null);
      setAdminComposerOpen(false);
      setAdminUserForm({
        fullName: "",
        email: "",
        password: "",
        phone: "",
        apartment: "",
        role: "resident",
        status: "active"
      });
    }

    async function handleDeleteManagedUser(userId) {
      const confirmed = window.confirm("Deseja excluir este usuario do condominio?");

      if (!confirmed) {
        return;
      }

      setAdminError("");
      setAdminMessage("");

      const response = await apiFetch(`/admin/users/${userId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        let message = "Nao foi possivel excluir o usuario.";

        try {
          const data = await readJsonSafe(response);
          message = getResponseMessage(response, data, message);
        } catch (_error) {
          // no-op
        }

        setAdminError(message);
        return;
      }

      if (sameId(editingManagedUserId, userId)) {
        resetManagedUserComposer();
      }

      setAdminMessage("Usuario excluido com sucesso.");
      await refreshProtectedData();
    }

  async function openChatForItem(item) {
    if (sameId(item.ownerId, currentUser?.id)) {
      setPage("anunciar");
      return;
    }

    try {
      const response = await apiFetch("/chats/threads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ itemId: item.id })
      });
      const data = await readJsonSafe(response);

      if (!response.ok) {
        throw new Error(getResponseMessage(response, data, "Nao foi possivel abrir a conversa."));
      }

      const normalizedThread = normalizeThread(data);
      setChatThreads((current) => {
        const otherThreads = current.filter((thread) => !sameId(thread.id, normalizedThread.id));
        return [
          normalizedThread,
          ...otherThreads
        ];
      });
      setPendingChatThreadId(normalizedThread.id);
      setSelectedChatId(normalizedThread.id);
      setRentalForms((current) => ({
        ...current,
        [normalizedThread.id]: {
          itemId: String(item.id),
          startDate: current[normalizedThread.id]?.startDate || "",
          endDate: current[normalizedThread.id]?.endDate || "",
          pickupNotes: current[normalizedThread.id]?.pickupNotes || ""
        }
      }));
      setPage("chats");
      await fetchChatMessages(normalizedThread.id);
      setChatDraft(`Oi! Gostaria de confirmar a disponibilidade do item ${item.title}.`);
    } catch (error) {
      setRentalError(error.message);
    }
  }

  async function handleSendChatMessage() {
    if (!selectedChat || !chatDraft.trim()) {
      return;
    }

    const response = await apiFetch(`/chats/threads/${selectedChat.id}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ body: chatDraft.trim() })
    });

    if (!response.ok) {
      return;
    }

    setChatDraft("");
    await fetchChatMessages(selectedChat.id);
  }

  async function handleDeleteChatThread(threadId) {
    const confirmed = window.confirm("Deseja apagar esta conversa?");

    if (!confirmed) {
      return;
    }

    const response = await apiFetch(`/chats/threads/${threadId}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      return;
    }

    setChatThreads((current) => current.filter((thread) => !sameId(thread.id, threadId)));
    setChatMessages((current) => current.filter((message) => !sameId(message.threadId, threadId)));

    if (sameId(selectedChatId, threadId)) {
      setSelectedChatId(null);
      setPendingChatThreadId(null);
      setChatDraft("");
    }
  }

  function AuthGate() {
    return (
      <div className="auth-gate-shell">
        <div className="auth-brand-card">
          <div className="logo auth-logo">
            <span className="logo-u">U</span>
            <span className="logo-word">saí</span>
          </div>
          <div className="hero-chip">Plataforma para condominios</div>
          <h1>Voce nao precisa ter, so precisa usar.</h1>
          <p>
            Alugue itens do seu condominio, como ferramentas, equipamentos,
            roupas, brinquedos e muito mais. Ganhe renda com o que esta
            parado e economize evitando compras desnecessarias.
          </p>
          <div className="auth-feature-list auth-feature-grid">
            <div className="feature-pill">Anuncios entre vizinhos</div>
            <div className="feature-pill">Gestao do condominio</div>
            <div className="feature-pill">Operacao organizada</div>
            <div className="feature-pill">Experiencia premium</div>
          </div>
          <div className="auth-brand-footer">
            <div className="auth-brand-proof">
              <strong>Privado para o predio</strong>
              <span>mais confianca nas locacoes internas</span>
            </div>
            <div className="auth-brand-proof">
              <strong>Pronto para operacao</strong>
              <span>visual de produto para apresentar e vender</span>
            </div>
          </div>
        </div>

        <div className="card card-pad auth-gate-card">
          <div className="login-badge">Acessar plataforma</div>
          <div className="auth-card-headline">
            <h2>Entre na sua conta</h2>
            <p>Continue sua operacao dentro do condominio.</p>
          </div>

          {authMessage ? <div className="aviso aviso-green">{authMessage}</div> : null}
          {authError ? <div className="aviso aviso-orange">{authError}</div> : null}

          <form className="stack-16" onSubmit={handleLoginSubmit}>
            <Field label="E-mail">
              <input className="form-input auth-input" type="email" name="email" value={loginForm.email} onChange={onChange(setLoginForm)} placeholder="seuemail@condominio.com" />
            </Field>
            <Field label="Senha">
              <input className="form-input auth-input" type="password" name="password" value={loginForm.password} onChange={onChange(setLoginForm)} placeholder="Digite sua senha" />
            </Field>
            <button type="submit" className="btn btn-blue btn-full btn-big">Entrar na plataforma</button>
          </form>
        </div>
      </div>
    );
  }

  function InicioPage() {
    return (
      <>
        <section className="home-hero">
          <div className="home-hero-main">
            <span className="hero-chip">Operacao do condominio</span>
            <h2>
              {isManagement
                ? "Gerencie acessos, anuncios e alugueis do predio em um unico lugar"
                : "Alugue e anuncie itens entre vizinhos com mais praticidade"}
            </h2>
            <p>
              {isManagement
                ? "O painel administrativo centraliza moradores, itens publicados e a operacao da plataforma dentro do seu condominio."
                : "Veja oportunidades perto de voce, anuncie itens parados e acompanhe tudo sem sair do aplicativo do predio."}
            </p>
            <div className="home-hero-actions">
              <button type="button" className="btn btn-blue" onClick={() => setPage(isManagement ? "gestao" : "explorar")}>
                {isManagement ? "Abrir painel do sindico" : "Explorar itens"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setPage("anunciar")}>
                Publicar novo item
              </button>
            </div>
          </div>
          <div className="home-hero-side">
            <div className="hero-side-card">
              <span>Perfil atual</span>
              <strong>{isManagement ? "Gestao do condominio" : "Morador ativo"}</strong>
            </div>
            <div className="hero-side-card">
              <span>Condominio</span>
              <strong>{currentUser?.condominiumName}</strong>
            </div>
          </div>
        </section>

        <div className="stat-row">
          <div className="stat-box"><div className="stat-num">{items.length}</div><div className="stat-lbl">Itens do condominio</div></div>
          <div className="stat-box"><div className="stat-num stat-green">{currency(earnings)}</div><div className="stat-lbl">Seus ganhos</div></div>
          <div className="stat-box"><div className="stat-num stat-orange">{myActiveRentals.length}</div><div className="stat-lbl">Locacoes ativas</div></div>
        </div>
        <div className="sec-title">O que voce quer fazer?</div>
        <div className="home-action-grid">
          <BigButton icon="🔍" title="Explorar itens" sub="Veja o que esta disponivel entre os moradores" onClick={() => setPage("explorar")} />
          <BigButton icon="📦" title="Anunciar item" sub="Coloque um item ocioso para aluguel" onClick={() => setPage("anunciar")} />
          <BigButton icon="📋" title="Meus alugueis" sub="Acompanhe pedidos, aprovacoes e entregas" onClick={() => setPage("alugueis")} />
          {isManagement ? <BigButton icon="🛡️" title="Painel do sindico" sub="Gerencie moradores e acessos do condominio" onClick={() => setPage("gestao")} /> : null}
        </div>
      </>
    );
  }

  function ExplorarPage() {
    return (
      <>
        <section className="explore-hero">
          <div className="explore-hero-copy">
            <span className="hero-chip">Vitrine do condominio</span>
            <h2>Encontre rapido o que voce precisa sem sair do predio</h2>
            <p>
              Explore anuncios dos moradores, filtre por categoria e compare as
              melhores opcoes para o seu uso.
            </p>
          </div>
          <div className="explore-search-card">
            <Field>
              <input
                className="form-input explore-search-input"
                placeholder="🔎 O que voce precisa?"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </Field>
            <div className="explore-summary">
              <div>
                <strong>{filteredItems.length}</strong>
                <span>resultados</span>
              </div>
              <div>
                <strong>{selectedCategory}</strong>
                <span>categoria ativa</span>
              </div>
            </div>
          </div>
        </section>

        <div className="sec-title">Categorias</div>
        <div className="category-showcase">
          {categoryOptions.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`category-card ${selectedCategory === category.name ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(category.name)}
            >
              <span className="category-card-name">{category.name}</span>
              <span className="category-card-count">{category.count} itens</span>
            </button>
          ))}
        </div>

        <div className="explore-results-head">
          <div>
            <div className="sec-title no-top">Itens disponiveis</div>
            <p>
              {filteredItems.length
                ? `Mostrando ${filteredItems.length} itens em ${selectedCategory}.`
                : `Nenhum item encontrado em ${selectedCategory}.`}
            </p>
          </div>
        </div>

        {!filteredItems.length ? (
          <div className="card empty-explore-state">
            <div className="empty-state-illustration">📦</div>
            <h3>Nenhum item encontrado para este filtro.</h3>
            <p>Tente trocar a categoria ou buscar por outro termo.</p>
            <button type="button" className="btn btn-outline" onClick={() => { setSelectedCategory("Geral"); setSearchTerm(""); }}>
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="explore-grid">
            {filteredItems.map((item) => (
              <article className="explore-item-card" key={item.id}>
                <div className="explore-item-media">
                  <img
                      src={
                        getPrimaryImage(item.imageUrl) ||
                        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80"
                      }
                    alt={item.title}
                  />
                  <span className={`badge ${badgeClass(item.status || "available")} floating-badge`}>
                    {itemStatusLabel(item.status || "available")}
                  </span>
                </div>
                <div className="explore-item-body">
                  <div className="explore-item-topline">
                    <span className="badge badge-blue">{item.category || "Sem categoria"}</span>
                    <strong>{currency(item.dailyPrice)}/dia</strong>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description || "Sem descricao detalhada."}</p>
                  <div className="explore-owner">
                    <div className="owner-avatar">{initials(item.ownerName)}</div>
                    <div>
                      <strong>{item.ownerName}</strong>
                      <span>{item.apartment}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-blue btn-full"
                    disabled={!sameId(item.ownerId, currentUser?.id) && item.status && item.status !== "available"}
                    onClick={() => openChatForItem(item)}
                  >
                    {sameId(item.ownerId, currentUser?.id)
                      ? "Seu anuncio"
                      : item.status && item.status !== "available"
                        ? "Indisponivel no momento"
                        : "Ver disponibilidade"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </>
    );
  }

  function ChatsPage() {
    const canRequestRental =
      selectedChat &&
      selectedChatItem &&
      !sameId(selectedChat.ownerId, currentUser?.id) &&
      (selectedChatItem.status || "available") === "available";

    return (
      <>
        <section className="chat-hero">
          <div className="chat-hero-main">
            <span className="hero-chip">Conversas do condominio</span>
            <h2>Converse com o morador antes de combinar a locacao</h2>
            <p>Use o chat para confirmar disponibilidade, tirar duvidas e alinhar retirada ou devolucao do item.</p>
          </div>
          <div className="chat-hero-side">
            <div className="hero-side-card">
              <span>Conversas abertas</span>
              <strong>{chatThreads.length}</strong>
            </div>
            <div className="hero-side-card">
              <span>Chat ativo</span>
              <strong>
                {selectedChat
                  ? sameId(selectedChat.ownerId, currentUser?.id)
                    ? selectedChat.requesterName
                    : selectedChat.ownerName
                  : "Selecione uma conversa"}
              </strong>
            </div>
          </div>
        </section>

        <section className="chat-layout">
          <aside className="chat-sidebar">
            <div className="chat-sidebar-head">
              <h3>Conversas</h3>
              <span>{chatThreads.length}</span>
            </div>
            <input
              className="form-input chat-search-input"
              value={chatSearchTerm}
              onChange={(event) => setChatSearchTerm(event.target.value)}
              placeholder="Buscar morador, item ou apartamento"
            />
            {!chatThreads.length ? (
              <div className="chat-empty-search">Nenhuma conversa iniciada ainda. Abra a vitrine e clique em “Ver disponibilidade”.</div>
            ) : !filteredChatThreads.length ? (
              <div className="chat-empty-search">Nenhuma conversa encontrada para esse filtro.</div>
            ) : (
              <div className="chat-thread-list">
                {filteredChatThreads.map((conversation) => {
                  const counterpart =
                    sameId(conversation.ownerId, currentUser?.id)
                      ? {
                          name: conversation.requesterName,
                          apartment: conversation.requesterApartment
                        }
                      : {
                          name: conversation.ownerName,
                          apartment: conversation.ownerApartment
                        };

                  return (
                    <div
                      key={conversation.id}
                      className={`chat-thread-card ${sameId(selectedChatId, conversation.id) ? "active" : ""}`}
                    >
                      <div className="chat-thread-top">
                        <button
                          type="button"
                          className="chat-thread-main"
                          onClick={() => {
                            setSelectedChatId(conversation.id);
                            setPendingChatThreadId(null);
                            setChatDraft("");
                          }}
                        >
                          <div className="owner-avatar">{initials(counterpart.name)}</div>
                          <div>
                            <strong>{counterpart.name}</strong>
                            <span>{counterpart.apartment}</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          className="chat-delete-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDeleteChatThread(conversation.id);
                          }}
                          aria-label={`Apagar conversa com ${counterpart.name}`}
                          title="Apagar conversa"
                        >
                          ×
                        </button>
                      </div>
                      <button
                        type="button"
                        className="chat-thread-body"
                        onClick={() => {
                          setSelectedChatId(conversation.id);
                          setPendingChatThreadId(null);
                          setChatDraft("");
                        }}
                      >
                        <div className="chat-thread-item">{conversation.itemTitle}</div>
                        <p>{conversation.lastMessage || "Conversa iniciada"}</p>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          {!chatThreads.length ? (
            <div className="empty-explore-state">
              <div className="empty-state-illustration">💬</div>
              <h3>Nenhuma conversa iniciada ainda</h3>
              <p>Abra a vitrine de itens e clique em “Ver disponibilidade” para iniciar uma conversa com o morador.</p>
              <button type="button" className="btn btn-blue" onClick={() => setPage("explorar")}>
                Explorar itens
              </button>
            </div>
          ) : (
            <div className="chat-panel">
              {selectedChat ? (
                <>
                  <div className="chat-panel-head">
                    {(() => {
                      const counterpart =
                        sameId(selectedChat.ownerId, currentUser?.id)
                          ? {
                              name: selectedChat.requesterName,
                              apartment: selectedChat.requesterApartment
                            }
                          : {
                              name: selectedChat.ownerName,
                              apartment: selectedChat.ownerApartment
                            };

                      return (
                        <div className="chat-panel-context">
                          <div className="owner-avatar">{initials(counterpart.name)}</div>
                          <div>
                            <h3>{counterpart.name}</h3>
                            <p>{selectedChat.itemTitle} • {counterpart.apartment}</p>
                          </div>
                        </div>
                      );
                    })()}
                    <span className="badge badge-blue">{selectedChat.category || "Item"}</span>
                  </div>

                  <div className="chat-message-list" ref={chatMessageListRef}>
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`chat-bubble ${sameId(message.senderId, currentUser?.id) ? "outgoing" : "incoming"}`}
                      >
                        <span>{message.body}</span>
                      </div>
                    ))}
                  </div>

                  <div className="chat-composer">
                    {selectedChat && !sameId(selectedChat.ownerId, currentUser?.id) ? (
                      <div className="chat-rental-card">
                        <div className="chat-rental-copy">
                          <strong>Gostou do item?</strong>
                          <span>
                            {canRequestRental
                              ? "Solicite a locacao aqui mesmo e o sistema vai registrar no seu painel."
                              : "Este item nao esta disponivel para novas locacoes neste momento."}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline btn-mini"
                          disabled={!canRequestRental}
                          onClick={() => setChatRentalOpen((current) => !current)}
                        >
                          {chatRentalOpen ? "Fechar pedido" : "Solicitar locacao"}
                        </button>
                      </div>
                    ) : null}

                    {chatRentalOpen && selectedChat ? (
                      <form className="chat-rental-form" onSubmit={(event) => handleRentalSubmit(event, selectedChat.itemId)}>
                        <div className="dual-grid">
                          <Field label="Data de inicio">
                            <input
                              className="form-input"
                              type="date"
                              value={rentalForms[selectedChat.itemId]?.startDate || ""}
                              onChange={(event) => onRentalChange(selectedChat.itemId, "startDate", event.target.value)}
                            />
                          </Field>
                          <Field label="Data de fim">
                            <input
                              className="form-input"
                              type="date"
                              value={rentalForms[selectedChat.itemId]?.endDate || ""}
                              onChange={(event) => onRentalChange(selectedChat.itemId, "endDate", event.target.value)}
                            />
                          </Field>
                        </div>
                        <Field label="Observacoes para retirada">
                          <textarea
                            className="form-textarea chat-rental-textarea"
                            value={rentalForms[selectedChat.itemId]?.pickupNotes || ""}
                            onChange={(event) => onRentalChange(selectedChat.itemId, "pickupNotes", event.target.value)}
                            placeholder="Ex.: posso retirar hoje a noite na portaria."
                          />
                        </Field>
                        <button type="submit" className="btn btn-green">
                          Enviar solicitacao de locacao
                        </button>
                      </form>
                    ) : null}

                    <textarea
                      className="form-textarea chat-textarea"
                      value={chatDraft}
                      onChange={(event) => setChatDraft(event.target.value)}
                      placeholder={`Escreva sobre a disponibilidade do item ${selectedChat.itemTitle}`}
                    />
                    <div className="chat-composer-actions">
                      <button type="button" className="btn btn-outline" onClick={() => setPage("explorar")}>
                        Voltar para vitrine
                      </button>
                      <button type="button" className="btn btn-blue" onClick={handleSendChatMessage}>
                        Enviar mensagem
                      </button>
                    </div>
                  </div>
                </>
              ) : pendingChatThreadId ? (
                <div className="empty-explore-state">
                  <div className="empty-state-illustration">💬</div>
                  <h3>Abrindo conversa</h3>
                  <p>Estamos carregando o chat do morador para voce.</p>
                </div>
              ) : (
                <div className="empty-explore-state">
                  <div className="empty-state-illustration">💬</div>
                  <h3>Escolha uma conversa</h3>
                  <p>Selecione uma conversa ao lado para falar com o morador sobre o item.</p>
                </div>
              )}
            </div>
          )}
        </section>
      </>
    );
  }

  function LegacyAnunciarPage() {
    return (
      <>
        <div className="aviso aviso-blue mb-20"><span className="aviso-icon">💡</span><span>Anunciar e gratis. A plataforma so cobra taxa quando houver locacao.</span></div>
        {itemMessage ? <div className="aviso aviso-green mb-20">{itemMessage}</div> : null}
        {itemError ? <div className="aviso aviso-orange mb-20">{itemError}</div> : null}

        <div className="card card-pad">
          <form className="stack-16" onSubmit={handleItemSubmit}>
            <div className="upload-box"><div className="u-icon">📷</div><p><strong>Adicione a imagem do item via URL</strong></p><p className="upload-sub">Use uma foto clara para aumentar as chances de aluguel.</p></div>
            <Field label="Nome do item"><input className="form-input" name="title" value={itemForm.title} onChange={onChange(setItemForm)} /></Field>
            <Field label="Categoria">
              <select className="form-select" name="categoryId" value={itemForm.categoryId} onChange={onChange(setItemForm)}>
                <option value="">Escolha uma categoria</option>
                {categoriesData.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </Field>
            <Field label="Descricao"><textarea className="form-textarea" name="description" value={itemForm.description} onChange={onChange(setItemForm)} /></Field>
            <div className="dual-grid">
              <Field label="Preco por dia"><input className="form-input" name="dailyPrice" value={itemForm.dailyPrice} onChange={onChange(setItemForm)} /></Field>
              <Field label="Caucao"><input className="form-input" name="depositAmount" value={itemForm.depositAmount} onChange={onChange(setItemForm)} /></Field>
            </div>
            <Field label="Estado do item"><input className="form-input" name="conditionNote" value={itemForm.conditionNote} onChange={onChange(setItemForm)} /></Field>
            <Field label="URL da imagem"><input className="form-input" name="imageUrl" value={itemForm.imageUrl} onChange={onChange(setItemForm)} /></Field>
            <button type="submit" className="btn btn-green btn-full btn-big">{editingItemId ? "Salvar alteracoes" : "Publicar meu item"}</button>
            {editingItemId ? <button type="button" className="btn btn-outline btn-full" onClick={cancelEdit}>Cancelar edicao</button> : null}
          </form>
        </div>

        <div className="sec-title">Seus itens</div>
        <div className="card">
          {!myItems.length ? <div className="empty-state">Voce ainda nao anunciou nenhum item.</div> : myItems.map((item) => (
            <div className="item-row" key={`my-${item.id}`}>
              <div className="item-emoji">📦</div>
              <div className="item-info"><div className="item-name">{item.title}</div><div className="item-owner">{item.conditionNote || "Sem observacoes"}</div></div>
              <div className="item-actions-col">
                <div className="item-price">{currency(item.dailyPrice)}<small>por dia</small></div>
                <div className="mini-actions">
                  <button type="button" className="btn btn-outline btn-mini" onClick={() => handleEditItem(item)}>Editar</button>
                  <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>Remover</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  function AnunciarPage() {
    return (
      <>
        <section className="announce-topbar">
          <div className="announce-topbar-copy">
            <span className="hero-chip">Seus anuncios</span>
            <h2>{editingItemId ? "Edicao rapida do anuncio" : "Publique um item sem desperdiçar espaco"}</h2>
            <p>Uma tela mais compacta, direta e com informacao suficiente para publicar rapido.</p>
          </div>
          <div className="announce-topbar-stats">
            <div className="announce-mini-stat">
              <strong>{myItems.length}</strong>
              <span>itens ativos</span>
            </div>
            <div className="announce-mini-stat">
                <strong>{myItems.filter((item) => item.imageUrl).length}</strong>
                <span>com foto</span>
            </div>
            <div className="announce-mini-stat">
              <strong>{currency(myItems[0]?.dailyPrice || 0)}</strong>
              <span>valor base</span>
            </div>
          </div>
        </section>

        <div className="aviso aviso-blue mb-20"><span className="aviso-icon">💡</span><span>Anunciar e gratis. A plataforma so cobra taxa quando houver locacao.</span></div>
        {itemMessage ? <div className="aviso aviso-green mb-20">{itemMessage}</div> : null}
        {itemError ? <div className="aviso aviso-orange mb-20">{itemError}</div> : null}

        <section className="announce-compact-layout">
          <div className="card card-pad announce-form-card">
            <div className="announce-form-head">
              <div>
                <span className="announce-kicker">Formulario</span>
                <h3>{editingItemId ? "Atualize os dados do item" : "Novo anuncio"}</h3>
              </div>
              <div className="announce-form-badge">{editingItemId ? "Edicao" : "Publicacao"}</div>
            </div>
            <form className="stack-16" onSubmit={handleItemSubmit}>
              <div className="announce-grid">
                <div className="announce-main-fields">
                  <Field label="Nome do item"><input className="form-input" name="title" value={itemForm.title} onChange={onChange(setItemForm)} placeholder="Ex.: Furadeira Bosch com maleta" /></Field>
                  <div className="dual-grid">
                    <Field label="Categoria">
                      <select className="form-select" name="categoryId" value={itemForm.categoryId} onChange={onChange(setItemForm)}>
                        <option value="">Escolha uma categoria</option>
                        {categoriesData.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                      </select>
                    </Field>
                    <Field label="Estado do item"><input className="form-input" name="conditionNote" value={itemForm.conditionNote} onChange={onChange(setItemForm)} placeholder="Pouco uso, revisado..." /></Field>
                  </div>
                  <Field label="Descricao"><textarea className="form-textarea announce-textarea" name="description" value={itemForm.description} onChange={onChange(setItemForm)} placeholder="Descreva o item, acessorios e combinados da locacao." /></Field>
                    <div className="dual-grid">
                      <Field label="Preco por dia"><input className="form-input" name="dailyPrice" value={itemForm.dailyPrice} onChange={onChange(setItemForm)} placeholder="25,00" /></Field>
                      <Field label="Valor mensal"><input className="form-input" name="depositAmount" value={itemForm.depositAmount} onChange={onChange(setItemForm)} placeholder="100,00" /></Field>
                    </div>
                  </div>

                  <aside className="announce-side-column">
                    <label className="upload-box upload-box-compact upload-box-clickable">
                      <input
                        className="file-input-native"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleItemImageChange}
                      />
                    {itemFormImages.length ? (
                      <div className="upload-preview-gallery">
                        <div className="upload-preview-copy">
                          <strong>Preview das fotos</strong>
                          <span>A primeira imagem vira a capa principal do anuncio.</span>
                        </div>
                        <div className="upload-preview-grid">
                          {itemFormImages.map((imageUrl, index) => (
                            <div className="upload-preview-tile" key={`${imageUrl.slice(0, 24)}-${index}`}>
                              <img src={imageUrl} alt={`${itemForm.title || "Preview do item"} ${index + 1}`} />
                              <button
                                type="button"
                                className="upload-preview-remove"
                                onClick={() => removeItemImage(index)}
                              >
                                ×
                              </button>
                              <span className="upload-preview-index">{index === 0 ? "Capa" : `Foto ${index + 1}`}</span>
                            </div>
                          ))}
                        </div>
                        <div className="upload-preview-footer">
                          <span>{itemFormImages.length}/5 fotos adicionadas</span>
                          <span>Clique para adicionar mais</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="u-icon">+</div>
                        <p><strong>Adicione fotos</strong></p>
                        <p className="upload-sub">Selecione ate 5 imagens para deixar o anuncio mais completo.</p>
                      </>
                    )}
                    </label>
                    <div className="announce-tip-card">
                      <strong>Dicas rapidas</strong>
                      <span>Use titulo especifico, preco objetivo e uma descricao curta do estado do item.</span>
                    </div>
                  </aside>
              </div>

              <div className="announce-actions">
                <button type="submit" className="btn btn-green btn-big">{editingItemId ? "Salvar alteracoes" : "Publicar meu item"}</button>
                {editingItemId ? <button type="button" className="btn btn-outline" onClick={cancelEdit}>Cancelar edicao</button> : null}
              </div>
            </form>
          </div>
        </section>

        <div className="sec-title">Seus itens</div>
        <div className="announce-owned-grid">
          {!myItems.length ? <div className="empty-state card">Voce ainda nao anunciou nenhum item.</div> : myItems.map((item) => (
            <article className="announce-owned-card" key={`my-${item.id}`}>
              <div className="announce-owned-top">
                <div className="announce-owned-icon">📦</div>
                <div className="announce-owned-copy">
                  <div className="item-name">{item.title}</div>
                  <div className="item-owner">{item.category || "Sem categoria"} • {item.conditionNote || "Sem observacoes"}</div>
                </div>
                <div className="item-price">{currency(item.dailyPrice)}<small>por dia</small></div>
              </div>
              <div className="mini-actions">
                <button type="button" className="btn btn-outline btn-mini" onClick={() => handleEditItem(item)}>Editar</button>
                <button
                  type="button"
                  className="btn btn-outline btn-mini"
                  onClick={() =>
                    handleItemAvailabilityToggle(
                      item,
                      item.status === "available" || !item.status ? "unavailable" : "available"
                    )
                  }
                >
                  {item.status === "available" || !item.status ? "Indisponivel" : "Reativar"}
                </button>
                <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>Remover</button>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  function LegacyAlugueisPage() {
    return (
      <>
        {rentalMessage ? <div className="aviso aviso-green mb-20">{rentalMessage}</div> : null}
        {rentalError ? <div className="aviso aviso-orange mb-20">{rentalError}</div> : null}
        <div className="sec-title">Pedidos e locacoes</div>
        <div className="stack-14">
          {!rentals.length ? <div className="card card-pad">Nenhuma locacao encontrada ainda.</div> : rentals.map((rental) => {
            const isOwner = sameId(rental.ownerId, currentUser?.id);
            const isRenter = sameId(rental.renterId, currentUser?.id);
            return (
              <div className="card" key={rental.id}>
                <div className="aluguel-card">
                  <div className="aluguel-header">
                    <div className="aluguel-emoji">📦</div>
                    <div><div className="aluguel-title">{rental.itemTitle}</div><div className="aluguel-sub">Dono: {rental.ownerName} | Locatario: {rental.renterName}</div></div>
                    <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                  </div>
                  <div className="aluguel-info">
                    <div className="aluguel-info-row">📅 <span>Periodo: <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong></span></div>
                    <div className="aluguel-info-row">💰 <span>Total: <strong>{currency(rental.totalAmount)}</strong></span></div>
                    <div className="aluguel-info-row">🔒 <span>Taxa plataforma: <strong>{currency(rental.platformFee)}</strong></span></div>
                  </div>
                  <div className="action-wrap">
                    {isOwner ? (
                      <>
                        <button type="button" className="btn btn-green btn-full" onClick={() => handleRentalStatusChange(rental.id, "approved")}>Aprovar</button>
                        <button type="button" className="btn btn-outline btn-full" onClick={() => handleRentalStatusChange(rental.id, "active")}>Marcar ativa</button>
                        <button type="button" className="btn btn-outline btn-full" onClick={() => handleRentalStatusChange(rental.id, "completed")}>Concluir</button>
                        <button type="button" className="btn btn-danger btn-full" onClick={() => handleRentalStatusChange(rental.id, "rejected")}>Rejeitar</button>
                      </>
                    ) : null}
                    {(isOwner || isRenter) ? <button type="button" className="btn btn-outline btn-full" onClick={() => handleRentalStatusChange(rental.id, "cancelled")}>Cancelar</button> : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  function AlugueisPage() {
    const rentalsAsRenter = rentals.filter(
      (rental) =>
        sameId(rental.renterId, currentUser?.id) &&
        !["completed", "cancelled", "rejected"].includes(rental.status)
    );
    const renterRentalHistory = rentals.filter(
      (rental) =>
        sameId(rental.renterId, currentUser?.id) &&
        rental.status === "completed"
    );
    const ownerRentalHistory = rentals.filter(
      (rental) =>
        sameId(rental.ownerId, currentUser?.id) &&
        rental.status === "completed"
    );

    return (
      <>
        {rentalMessage ? <div className="aviso aviso-green mb-20">{rentalMessage}</div> : null}
        {rentalError ? <div className="aviso aviso-orange mb-20">{rentalError}</div> : null}

        <section className="rentals-hero">
          <div className="rentals-hero-main">
            <span className="hero-chip">Controle operacional</span>
            <h2>Pedidos, aprovacoes e devolucoes em um so lugar</h2>
            <p>Veja o que voce recebeu, o que pediu e quais locacoes exigem acao agora.</p>
          </div>
          <div className="rentals-kpi-grid">
            <div className="rentals-kpi-card">
              <strong>{rentalDashboard.pending}</strong>
              <span>aguardando aprovacao</span>
            </div>
            <div className="rentals-kpi-card">
              <strong>{rentalDashboard.active}</strong>
              <span>locacoes ativas</span>
            </div>
            <div className="rentals-kpi-card">
              <strong>{rentalDashboard.mineBorrowed}</strong>
              <span>pedidos em aberto</span>
            </div>
            <div className="rentals-kpi-card rentals-kpi-accent">
              <strong>{currency(rentalDashboard.completedValue)}</strong>
              <span>ganhos concluidos</span>
            </div>
          </div>
        </section>

        <div className="rentals-filter-row">
          {rentalViewOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              className={`rentals-filter-pill ${rentalView === option.key ? "active" : ""}`}
              onClick={() => setRentalView(option.key)}
            >
              <span>{option.label}</span>
              <strong>{option.count}</strong>
            </button>
          ))}
        </div>

        {!filteredRentals.length ? (
          <div className="empty-explore-state rentals-empty-state">
            <div className="empty-state-illustration">📋</div>
            <h3>Nenhuma locacao nesta etapa</h3>
            <p>Quando houver pedidos ou alugueis ativos, o acompanhamento vai aparecer aqui com status e proximas acoes.</p>
          </div>
        ) : (
          <div className="rentals-board">
            {filteredRentals.map((rental) => {
              const isOwner = sameId(rental.ownerId, currentUser?.id);
              const isRenter = sameId(rental.renterId, currentUser?.id);
              const timelineSteps = [
                { key: "requested", label: "Solicitado" },
                { key: "approved", label: "Aprovado" },
                { key: "active", label: "Em uso" },
                { key: "completed", label: "Concluido" }
              ];
              const currentStep = timelineSteps.findIndex((step) => step.key === rental.status);

              return (
                <article className="rentals-card" key={rental.id}>
                  <div className="rentals-card-head">
                    <div className="rentals-item-mark">📦</div>
                    <div className="rentals-card-title">
                      <h3>{rental.itemTitle}</h3>
                      <p>{isOwner ? `Pedido recebido de ${rental.renterName}` : `Item de ${rental.ownerName}`}</p>
                    </div>
                    <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                  </div>

                  <div className="rentals-card-meta">
                    <div><span>Periodo</span><strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong></div>
                    <div><span>Total</span><strong>{currency(rental.totalAmount)}</strong></div>
                    <div><span>Taxa</span><strong>{currency(rental.platformFee)}</strong></div>
                    <div><span>Papel</span><strong>{isOwner ? "Voce aluga" : "Voce utiliza"}</strong></div>
                  </div>

                  <div className="rentals-people-row">
                    <div className="rentals-person-chip">
                      <span>Dono</span>
                      <strong>{rental.ownerName}</strong>
                    </div>
                    <div className="rentals-person-chip">
                      <span>Locatario</span>
                      <strong>{rental.renterName}</strong>
                    </div>
                  </div>

                  <div className="rentals-timeline">
                    {timelineSteps.map((step, index) => {
                      const done = currentStep >= index || (rental.status === "completed" && index <= 3);
                      return (
                        <div key={step.key} className={`rentals-step ${done ? "done" : ""}`}>
                          <div className="rentals-step-dot" />
                          <span>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rentals-action-grid">
                    {isOwner && rental.status === "requested" ? <button type="button" className="btn btn-green" onClick={() => handleRentalStatusChange(rental.id, "approved")}>Aprovar pedido</button> : null}
                    {isOwner && rental.status === "requested" ? <button type="button" className="btn btn-danger" onClick={() => handleRentalStatusChange(rental.id, "rejected")}>Recusar</button> : null}
                    {isOwner && rental.status === "approved" ? <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "active")}>Marcar retirada</button> : null}
                    {isOwner && rental.status === "active" ? <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "completed")}>Confirmar devolucao</button> : null}
                    {(isOwner || isRenter) && ["requested", "approved"].includes(rental.status) ? <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "cancelled")}>Cancelar</button> : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section className="rentals-assets-section">
          <div className="rentals-assets-head">
            <div>
              <span className="profile-section-kicker">Gestao pessoal</span>
              <h3>Organize o que voce publica e o que voce aluga</h3>
              <p>Separe rapidamente seus anuncios dos itens que voce pegou com outros moradores.</p>
            </div>
          </div>

          <div className="rentals-assets-grid">
            <div className="rentals-assets-column">
              <section className="rentals-subpanel">
              <div className="rentals-assets-title-row">
                <div>
                  <h4>Itens que publiquei</h4>
                  <p>Edite, ajuste valores ou exclua os itens que outros moradores podem alugar.</p>
                </div>
                <div className="rentals-assets-title-actions">
                  <span className="rentals-count-chip">{myItems.length} itens</span>
                  <button type="button" className="btn btn-blue btn-mini" onClick={() => setPage("anunciar")}>
                    Novo item
                  </button>
                </div>
              </div>

              <div className="rentals-subpanel-body">
              {!myItems.length ? (
                <div className="rentals-asset-empty">
                  Voce ainda nao publicou nenhum item para locacao no condominio.
                </div>
              ) : (
                <div className="rentals-asset-card-grid">
                  {myItems.map((item) => (
                    <article className="rentals-item-manage-card" key={`manage-item-${item.id}`}>
                      <div className="rentals-item-manage-head">
                        <div className="rentals-item-manage-main">
                          <div className="rentals-item-thumb">
                            {getPrimaryImage(item.imageUrl) ? <img src={getPrimaryImage(item.imageUrl)} alt={item.title} /> : <span>📦</span>}
                          </div>
                          <div className="rentals-item-manage-copy">
                            <strong>{item.title}</strong>
                            <span>{item.category || "Sem categoria"} • {item.conditionNote || "Sem observacoes"}</span>
                          </div>
                        </div>
                        <span className={`badge ${badgeClass(item.status || "available")}`}>
                          {itemStatusLabel(item.status || "available")}
                        </span>
                      </div>
                      <div className="rentals-item-manage-meta">
                        <div>
                          <span>Valor por dia</span>
                          <strong>{currency(item.dailyPrice)}</strong>
                        </div>
                          <div>
                            <span>Valor mensal</span>
                            <strong>{currency(item.depositAmount)}</strong>
                          </div>
                      </div>
                      <div className="rentals-inline-actions">
                        <button type="button" className="btn btn-outline btn-mini" onClick={() => handleEditItem(item)}>
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-mini"
                          onClick={() =>
                            handleItemAvailabilityToggle(
                              item,
                              item.status === "available" || !item.status ? "unavailable" : "available"
                            )
                          }
                        >
                          {item.status === "available" || !item.status ? "Marcar indisponivel" : "Reativar item"}
                        </button>
                        <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>
                          Excluir
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              </div>
              </section>

              <section className="rentals-subpanel rentals-history-block">
                <div className="rentals-assets-title-row rentals-subsection-head">
                  <div>
                    <h4>Historico dos meus itens alugados</h4>
                    <p>Depois da devolucao, os alugueis concluidos ficam registrados aqui.</p>
                  </div>
                  <span className="rentals-count-chip">{ownerRentalHistory.length} concluidos</span>
                </div>

                <div className="rentals-subpanel-body">
                {!ownerRentalHistory.length ? (
                  <div className="rentals-asset-empty">
                    Quando um morador devolver um item seu e a locacao for concluida, ela vai aparecer neste historico.
                  </div>
                ) : (
                  <div className="rentals-asset-card-grid">
                    {ownerRentalHistory.map((rental) => (
                      <article className="rentals-item-manage-card history" key={`owner-history-${rental.id}`}>
                        <div className="rentals-item-manage-head">
                          <div className="rentals-item-manage-main">
                            <div className="rentals-item-thumb history">
                              <span>📘</span>
                            </div>
                            <div className="rentals-item-manage-copy">
                              <strong>{rental.itemTitle}</strong>
                              <span>Alugado para {rental.renterName}</span>
                              {rental.itemDeletedAt ? <small className="history-flag">Anuncio removido</small> : null}
                            </div>
                          </div>
                          <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                        </div>
                        <div className="rentals-item-manage-meta">
                          <div>
                            <span>Periodo</span>
                            <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong>
                          </div>
                          <div>
                            <span>Total recebido</span>
                            <strong>{currency(rental.totalAmount)}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                </div>
              </section>
            </div>

            <div className="rentals-assets-column">
              <section className="rentals-subpanel">
              <div className="rentals-assets-title-row">
                <div>
                  <h4>Itens que estou alugando</h4>
                  <p>Veja os itens pedidos por voce, com status, dono e proximos passos.</p>
                </div>
                <span className="rentals-count-chip">{rentalsAsRenter.length} itens</span>
              </div>

              <div className="rentals-subpanel-body">
              {!rentalsAsRenter.length ? (
                <div className="rentals-asset-empty">
                  Nenhum item alugado por voce ainda. Quando fizer um pedido, ele vai aparecer aqui.
                </div>
              ) : (
                <div className="rentals-asset-card-grid">
                  {rentalsAsRenter.map((rental) => (
                    <article className="rentals-item-manage-card borrowed" key={`borrowed-item-${rental.id}`}>
                      <div className="rentals-item-manage-head">
                        <div className="rentals-item-manage-main">
                          <div className="rentals-item-thumb borrowed">
                            <span>🤝</span>
                          </div>
                          <div className="rentals-item-manage-copy">
                            <strong>{rental.itemTitle}</strong>
                            <span>Com {rental.ownerName}</span>
                          </div>
                        </div>
                        <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                      </div>
                      <div className="rentals-item-manage-meta">
                        <div>
                          <span>Periodo</span>
                          <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong>
                        </div>
                        <div>
                          <span>Total</span>
                          <strong>{currency(rental.totalAmount)}</strong>
                        </div>
                      </div>
                      <div className="rentals-inline-actions">
                        <button type="button" className="btn btn-outline btn-mini" onClick={() => setRentalView("meus")}>
                          Ver no painel
                        </button>
                        {["requested", "approved"].includes(rental.status) ? (
                          <button
                            type="button"
                            className="btn btn-danger btn-mini"
                            onClick={() => handleRentalStatusChange(rental.id, "cancelled")}
                          >
                            Cancelar
                          </button>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              )}
              </div>
              </section>

              <section className="rentals-subpanel rentals-history-block">
                <div className="rentals-assets-title-row rentals-subsection-head">
                  <div>
                    <h4>Historico do que eu aluguei</h4>
                    <p>Quando a devolucao for concluida, o item sai do painel atual e fica salvo aqui.</p>
                  </div>
                  <span className="rentals-count-chip">{renterRentalHistory.length} concluidos</span>
                </div>

                <div className="rentals-subpanel-body">
                {!renterRentalHistory.length ? (
                  <div className="rentals-asset-empty">
                    Seus alugueis concluidos vao aparecer aqui como historico.
                  </div>
                ) : (
                  <div className="rentals-asset-card-grid">
                    {renterRentalHistory.map((rental) => (
                      <article className="rentals-item-manage-card history" key={`renter-history-${rental.id}`}>
                        <div className="rentals-item-manage-head">
                          <div className="rentals-item-manage-main">
                            <div className="rentals-item-thumb history">
                              <span>🧾</span>
                            </div>
                            <div className="rentals-item-manage-copy">
                              <strong>{rental.itemTitle}</strong>
                              <span>Item de {rental.ownerName}</span>
                              {rental.itemDeletedAt ? <small className="history-flag">Anuncio removido</small> : null}
                            </div>
                          </div>
                          <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                        </div>
                        <div className="rentals-item-manage-meta">
                          <div>
                            <span>Periodo</span>
                            <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong>
                          </div>
                          <div>
                            <span>Total pago</span>
                            <strong>{currency(rental.totalAmount)}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                </div>
              </section>
            </div>
          </div>
        </section>
      </>
    );
  }

  function GestaoPage() {
    return (
      <>
        <section className="management-hero">
          <div className="management-hero-main">
            <span className="hero-chip">Painel do sindico</span>
            <h2>Controle acessos e organize quem entra na plataforma</h2>
            <p>Um painel mais limpo para criar moradores, acompanhar perfis e manter a operacao do condominio organizada.</p>
            <div className="management-hero-actions">
                <button
                  type="button"
                  className="btn btn-blue"
                  onClick={() => {
                    if (adminComposerOpen) {
                      resetManagedUserComposer();
                    } else {
                      setAdminComposerOpen(true);
                    }
                  }}
                >
                  {adminComposerOpen ? "Fechar cadastro" : "Criar usuario"}
                </button>
              </div>
            </div>
          <div className="management-hero-side">
            <div className="hero-side-card">
              <span>Usuarios totais</span>
              <strong>{managedUsers.length}</strong>
            </div>
            <div className="hero-side-card">
              <span>Acessos ativos</span>
              <strong>{managedUsers.filter((u) => u.status === "active").length}</strong>
            </div>
            <div className="hero-side-card">
              <span>Moradores</span>
              <strong>{managedUsers.filter((u) => u.role === "resident").length}</strong>
            </div>
          </div>
        </section>

        <div className="stat-row">
          <div className="stat-box"><div className="stat-num">{managedUsers.length}</div><div className="stat-lbl">Usuarios cadastrados</div></div>
          <div className="stat-box"><div className="stat-num">{managedUsers.filter((u) => u.status === "active").length}</div><div className="stat-lbl">Acessos ativos</div></div>
          <div className="stat-box"><div className="stat-num">{managedUsers.filter((u) => u.role === "resident").length}</div><div className="stat-lbl">Moradores</div></div>
        </div>
          <div className="aviso aviso-blue mb-20"><span className="aviso-icon">🛡️</span><span>Aqui o sindico controla os acessos do condominio. Moradores entram apenas com login, depois de criados por voce.</span></div>
          {adminMessage ? <div className="aviso aviso-green mb-20">{adminMessage}</div> : null}
          {adminError ? <div className="aviso aviso-orange mb-20">{adminError}</div> : null}
          {itemMessage ? <div className="aviso aviso-green mb-20">{itemMessage}</div> : null}
          {itemError ? <div className="aviso aviso-orange mb-20">{itemError}</div> : null}

          {adminComposerOpen ? (
            <div className="card card-pad management-composer">
              <div className="management-composer-head">
                <div>
                  <span className="profile-section-kicker">{editingManagedUserId ? "Editar acesso" : "Novo acesso"}</span>
                  <h3>{editingManagedUserId ? "Editar usuario do condominio" : "Criar usuario do condominio"}</h3>
                </div>
                <button type="button" className="btn btn-outline" onClick={resetManagedUserComposer}>Cancelar</button>
              </div>
              <form className="stack-16" onSubmit={handleCreateManagedUser}>
                <div className="management-form-grid">
                <Field label="Nome completo"><input className="form-input" name="fullName" value={adminUserForm.fullName} onChange={onChange(setAdminUserForm)} placeholder="Ex.: Mariana Costa" /></Field>
                <Field label="E-mail"><input className="form-input" type="email" name="email" value={adminUserForm.email} onChange={onChange(setAdminUserForm)} placeholder="morador@condominio.com" /></Field>
                <Field label="Apartamento"><input className="form-input" name="apartment" value={adminUserForm.apartment} onChange={onChange(setAdminUserForm)} placeholder="Bloco A - 102" /></Field>
                <Field label="Telefone"><input className="form-input" name="phone" value={adminUserForm.phone} onChange={onChange(setAdminUserForm)} placeholder="(11) 99999-9999" /></Field>
                  <Field label={editingManagedUserId ? "Nova senha (opcional)" : "Senha inicial"}><input className="form-input" type="password" name="password" value={adminUserForm.password} onChange={onChange(setAdminUserForm)} placeholder={editingManagedUserId ? "Preencha apenas se quiser trocar" : "Senha provisoria"} /></Field>
                  <Field label="Perfil">
                    <select className="form-select" name="role" value={adminUserForm.role} onChange={onChange(setAdminUserForm)}>
                      <option value="resident">Morador</option>
                    {currentUser?.role === "admin" ? <option value="manager">Gestor auxiliar</option> : null}
                  </select>
                </Field>
                </div>
                <div className="management-composer-actions">
                  <button type="submit" className="btn btn-green btn-big">{editingManagedUserId ? "Salvar alteracoes" : "Criar usuario"}</button>
                </div>
              </form>
            </div>
          ) : null}

        <section className="management-directory">
          <div className="management-directory-head">
            <div>
              <div className="sec-title management-directory-title">Usuarios do condominio</div>
              <p className="management-directory-sub">
                Busque rapidamente por nome, bloco, apartamento ou e-mail para localizar um acesso.
              </p>
            </div>
            <div className="management-directory-search">
              <input
                className="form-input management-filter-input"
                value={adminSearchTerm}
                onChange={(event) => setAdminSearchTerm(event.target.value)}
                placeholder="Buscar por nome, bloco, apartamento ou e-mail"
              />
            </div>
          </div>
          {filteredManagedUsers.length ? (
            <div className="management-directory-summary">
              <span>{filteredManagedUsers.length} resultado(s)</span>
              <span>{filteredManagedUsers.filter((user) => user.status === "active").length} ativo(s)</span>
            </div>
          ) : null}
        </section>
        {!managedUsers.length ? (
          <div className="empty-explore-state management-empty-state">
            <div className="empty-state-illustration">👥</div>
            <h3>Nenhum usuario cadastrado ainda</h3>
            <p>Crie o primeiro acesso para comecar a operacao do condominio.</p>
          </div>
        ) : !filteredManagedUsers.length ? (
          <div className="empty-explore-state management-empty-state">
            <div className="empty-state-illustration">🔎</div>
            <h3>Nenhum usuario encontrado</h3>
            <p>Tente buscar pelo nome do morador, bloco ou numero do apartamento.</p>
          </div>
          ) : (
          <div className="management-user-list">
            <div className="management-user-list-head">
              <span>Morador</span>
              <span>Local</span>
              <span>Contato</span>
              <span>Perfil</span>
              <span>Status</span>
              <span>Acoes</span>
            </div>
              {filteredManagedUsers.map((user) => (
                <article className="management-user-row" key={user.id}>
                  <div className="management-user-primary">
                    <div className="item-emoji small management-user-avatar">{initials(user.fullName)}</div>
                    <div className="management-user-copy">
                      <div className="item-name">{user.fullName}</div>
                      <div className="item-owner">ID #{user.id}</div>
                    </div>
                  </div>
                  <div className="management-user-cell">
                    <strong>{user.apartment}</strong>
                    <span>Apartamento</span>
                  </div>
                  <div className="management-user-cell">
                    <strong>{user.email}</strong>
                    <span>{user.phone || "Sem telefone"}</span>
                  </div>
                  <div className="management-user-cell">
                    <strong>{userRoleLabel(user.role)}</strong>
                    <span>Acesso do usuario</span>
                  </div>
                  <div className="management-user-cell management-user-status">
                    <span className={`badge ${badgeClass(user.status)}`}>{user.status}</span>
                  </div>
                  <div className="management-user-actions">
                    <button type="button" className="btn btn-outline btn-mini" onClick={() => startEditingManagedUser(user)}>Editar</button>
                    <button type="button" className="btn btn-outline btn-mini" onClick={() => handleManagedUserStatus(user.id, "active")}>Ativar</button>
                    <button type="button" className="btn btn-danger btn-mini" onClick={() => handleManagedUserStatus(user.id, "blocked")}>Bloquear</button>
                    <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteManagedUser(user.id)}>Excluir</button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <section className="management-directory management-items-directory">
            <div className="management-directory-head">
              <div>
                <div className="sec-title management-directory-title">Anuncios dos moradores</div>
                <p className="management-directory-sub">
                  Modere a vitrine do condominio para tirar do ar ou excluir anuncios fora do contexto da plataforma.
                </p>
              </div>
              <div className="management-directory-search">
                <input
                  className="form-input management-filter-input"
                  value={adminItemSearchTerm}
                  onChange={(event) => setAdminItemSearchTerm(event.target.value)}
                  placeholder="Buscar por item, morador, categoria ou apartamento"
                />
              </div>
            </div>
            {filteredModeratedItems.length ? (
              <div className="management-directory-summary">
                <span>{filteredModeratedItems.length} anuncio(s)</span>
                <span>{filteredModeratedItems.filter((item) => item.status === "available").length} disponivel(is)</span>
              </div>
            ) : null}
          </section>

          {!moderatedItems.length ? (
            <div className="empty-explore-state management-empty-state">
              <div className="empty-state-illustration">📦</div>
              <h3>Nenhum anuncio de morador para moderar</h3>
              <p>Quando os moradores publicarem itens, o controle administrativo vai aparecer aqui.</p>
            </div>
          ) : !filteredModeratedItems.length ? (
            <div className="empty-explore-state management-empty-state">
              <div className="empty-state-illustration">🔎</div>
              <h3>Nenhum anuncio encontrado</h3>
              <p>Tente buscar pelo nome do item, morador, categoria ou apartamento.</p>
            </div>
          ) : (
            <div className="management-user-list management-item-list">
              <div className="management-user-list-head management-item-list-head">
                <span>Anuncio</span>
                <span>Morador</span>
                <span>Categoria</span>
                <span>Preco</span>
                <span>Status</span>
                <span>Acoes</span>
              </div>
              {filteredModeratedItems.map((item) => (
                <article className="management-user-row management-item-row" key={`moderation-${item.id}`}>
                  <div className="management-user-primary">
                    <div className="item-emoji small management-user-avatar">📦</div>
                    <div className="management-user-copy">
                      <div className="item-name">{item.title}</div>
                      <div className="item-owner">{item.description}</div>
                    </div>
                  </div>
                  <div className="management-user-cell">
                    <strong>{item.ownerName}</strong>
                    <span>{item.apartment}</span>
                  </div>
                  <div className="management-user-cell">
                    <strong>{item.category || "Sem categoria"}</strong>
                    <span>{item.conditionNote || "Sem observacao"}</span>
                  </div>
                  <div className="management-user-cell">
                    <strong>{currency(item.dailyPrice)}</strong>
                    <span>por dia</span>
                  </div>
                  <div className="management-user-cell management-user-status">
                    <span className={`badge ${badgeClass(item.status)}`}>{itemStatusLabel(item.status)}</span>
                  </div>
                  <div className="management-user-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-mini"
                      onClick={() =>
                        handleItemAvailabilityToggle(
                          item,
                          item.status === "available" || !item.status ? "unavailable" : "available"
                        )
                      }
                    >
                      {item.status === "available" || !item.status ? "Tirar do ar" : "Reativar"}
                    </button>
                    <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      );
    }

  function PerfilPage() {
    return (
      <>
        <section className="profile-layout">
          <div className="profile-main-column">
            <div className="profile-identity-card">
              <div className="profile-identity-top">
                <div className="perfil-av profile-av-large">{initials(currentUser?.fullName)}</div>
                <div className="profile-head-copy">
                  <span className="hero-chip">{currentUser?.role === "admin" ? "Sindico administrador" : currentUser?.role === "manager" ? "Gestor auxiliar" : "Morador verificado"}</span>
                  <div className="perfil-nome">{currentUser?.fullName}</div>
                  <div className="perfil-apt">Apartamento {currentUser?.apartment}</div>
                  <div className="perfil-apt">{currentUser?.condominiumName}</div>
                  <div className="stars">★★★★★</div>
                  <div className="perfil-sub">Perfil {currentUser?.role} ativo na plataforma com acesso liberado no condominio.</div>
                </div>
              </div>

              <div className="profile-metric-grid">
                <div className="profile-metric-card">
                  <strong>{profileMetrics.listedItems}</strong>
                  <span>itens anunciados</span>
                </div>
                <div className="profile-metric-card">
                  <strong>{profileMetrics.rentedTimes}</strong>
                  <span>locacoes concluidas</span>
                </div>
                <div className="profile-metric-card">
                  <strong>{profileMetrics.activeRequests}</strong>
                  <span>pedidos em andamento</span>
                </div>
                <div className="profile-metric-card profile-metric-accent">
                  <strong>{currency(profileMetrics.completedRevenue)}</strong>
                  <span>ganhos acumulados</span>
                </div>
              </div>
            </div>

            <div className="profile-section-card">
              <div className="profile-section-head">
                <div>
                  <span className="profile-section-kicker">Conta</span>
                  <h3>Dados do seu acesso</h3>
                </div>
              </div>
              <div className="profile-info-grid">
                <div><span>E-mail</span><strong>{currentUser?.email || "Nao informado"}</strong></div>
                <div><span>Telefone</span><strong>{currentUser?.phone || "Nao informado"}</strong></div>
                <div><span>Apartamento</span><strong>{currentUser?.apartment}</strong></div>
                <div><span>Condominio</span><strong>{currentUser?.condominiumName}</strong></div>
              </div>
            </div>
          </div>

          <aside className="profile-side-column">
            <div className="profile-section-card">
              <div className="profile-section-head">
                <div>
                  <span className="profile-section-kicker">Atividade</span>
                  <h3>Resumo rapido</h3>
                </div>
              </div>
              <div className="profile-activity-list">
                <div className="profile-activity-item">
                  <strong>{profileMetrics.pendingActions}</strong>
                  <span>pedidos aguardando sua resposta</span>
                </div>
                <div className="profile-activity-item">
                  <strong>{myItems.length ? myItems[0].title : "Nenhum item ainda"}</strong>
                  <span>ultimo item em destaque</span>
                </div>
                <div className="profile-activity-item">
                  <strong>{rentals.length}</strong>
                  <span>movimentacoes totais na sua conta</span>
                </div>
              </div>
            </div>

            <div className="profile-section-card">
              <div className="profile-section-head">
                <div>
                  <span className="profile-section-kicker">Acoes rapidas</span>
                  <h3>O que voce quer fazer agora</h3>
                </div>
              </div>
              <div className="profile-action-stack">
                <RowButton icon="📦" label="Gerenciar meus itens" onClick={() => setPage("anunciar")} />
                <RowButton icon="📋" label="Ver minhas locacoes" onClick={() => setPage("alugueis")} />
                {isManagement ? <RowButton icon="🛡️" label="Abrir painel do sindico" onClick={() => setPage("gestao")} /> : null}
                <RowButton icon="🚪" label="Encerrar sessao" onClick={handleLogout} />
              </div>
            </div>
          </aside>
        </section>
      </>
    );
  }

  const pageViewModel = {
    authMessage,
    authError,
    handleLoginSubmit,
    loginForm,
    onChange,
    setLoginForm,
    isManagement,
    isPlatformAdmin,
    setPage,
    currentUser,
    items,
    earnings,
    myActiveRentals,
    categoryOptions,
    selectedCategory,
    setSelectedCategory,
      filteredItems,
    itemUsageMap,
    openPhotoViewer,
    searchTerm,
    setSearchTerm,
    openChatForItem,
    selectedChat,
    selectedChatItem,
    chatThreads,
    filteredChatThreads,
    selectedChatId,
    setSelectedChatId,
    pendingChatThreadId,
    setPendingChatThreadId,
    setChatDraft,
    chatSearchTerm,
    setChatSearchTerm,
    handleDeleteChatThread,
    chatMessages,
    chatMessageListRef,
    chatRentalOpen,
    setChatRentalOpen,
    handleRentalSubmit,
    rentalForms,
    onRentalChange,
    selectedChatRentalItems,
    chatDraft,
    handleSendChatMessage,
    editingItemId,
    myItems,
    itemMessage,
    itemError,
    categoriesData,
    handleItemSubmit,
    itemForm,
    setItemForm,
    itemFormImages,
    handleItemImageChange,
    removeItemImage,
    cancelEdit,
    handleEditItem,
    handleItemAvailabilityToggle,
    handleDeleteItem,
    rentalMessage,
    rentalError,
    rentals,
    rentalDashboard,
    rentalViewOptions,
    rentalView,
    setRentalView,
    filteredRentals,
    handleRentalStatusChange,
    handleRentalPaymentRequest,
    setAdminComposerOpen,
    adminComposerOpen,
    resetManagedUserComposer,
    managedUsers,
    adminMessage,
    adminError,
    editingManagedUserId,
    handleCreateManagedUser,
    adminUserForm,
    setAdminUserForm,
    filteredManagedUsers,
    adminSearchTerm,
    setAdminSearchTerm,
    startEditingManagedUser,
    handleManagedUserStatus,
    handleDeleteManagedUser,
    filteredModeratedItems,
    adminItemSearchTerm,
    setAdminItemSearchTerm,
    moderatedItems,
    profileMetrics,
    financeSummary,
    financeEntries,
    financeReport,
    financeMessage,
    financeError,
    clearFinanceMessage,
    clearFinanceError,
    handleMarkPayoutPaid,
    handleRejectPayout,
    handleFinanceRefresh,
    handleLogout
  };

  function renderPage() {
    if (page === "financeiro" && isPlatformAdmin) return <UsaiFinancePageView app={pageViewModel} />;
    if (page === "explorar") return <ExplorarPageView app={pageViewModel} />;
    if (page === "chats") return <ChatsPageView app={pageViewModel} />;
    if (page === "anunciar") return <AnunciarPageView app={pageViewModel} />;
    if (page === "alugueis") return <AlugueisPageView app={pageViewModel} />;
    if (page === "gestao" && isManagement) return <GestaoPageView app={pageViewModel} />;
    if (page === "perfil") return <PerfilPageView app={pageViewModel} />;
    return <InicioPageView app={pageViewModel} />;
  }

  if (!currentUser) return <AuthGatePage app={pageViewModel} />;

  return (
    <div className={`app-shell ${isPlatformAdmin ? "finance-shell" : ""}`}>
      <header id="topo" className={isPlatformAdmin ? "finance-topbar" : ""}>
        <div className="logo">
          <span className="logo-u">U</span>
          <span className="logo-word">saí</span>
        </div>
        <div className="condo-name">
          {isPlatformAdmin ? "USAI Financeiro" : `🏢 ${marketingCondominiumLabel}`}
        </div>
        {isPlatformAdmin ? (
          <div className="top-nav-actions">
            <button
              type="button"
              className={`top-nav-btn ${page === "financeiro" ? "active" : ""}`}
              onClick={() => setPage("financeiro")}
            >
              Financeiro
            </button>
            <button
              type="button"
              className={`top-nav-btn ${page === "perfil" ? "active" : ""}`}
              onClick={() => setPage("perfil")}
            >
              Perfil
            </button>
          </div>
        ) : null}
        <button
          type="button"
          className="user-pill"
          onClick={() => setPage(isPlatformAdmin ? "financeiro" : "perfil")}
        >
          <div className="av">{initials(currentUser.fullName)}</div>
          <div>
            <div className="uname">{currentUser.fullName}</div>
            <div className="uapt">
              {userRoleLabel(currentUser.role)}
              {!isPlatformAdmin && currentUser.apartment ? ` - ${currentUser.apartment}` : ""}
            </div>
          </div>
        </button>
      </header>
      <main id="content" className={isPlatformAdmin ? "finance-content" : ""}>{renderPage()}</main>
      {photoViewer.open ? (
        <div className="photo-viewer-backdrop" onClick={closePhotoViewer}>
          <div className="photo-viewer-modal" onClick={(event) => event.stopPropagation()}>
            <div className="photo-viewer-head">
              <div>
                <span className="hero-chip">Galeria do anuncio</span>
                <h3>{photoViewer.title}</h3>
                <p>
                  Foto {photoViewer.index + 1} de {photoViewer.images.length}
                </p>
              </div>
              <button type="button" className="photo-viewer-close" onClick={closePhotoViewer}>
                ×
              </button>
            </div>
            <div className="photo-viewer-stage">
              {photoViewer.images.length > 1 ? (
                <button
                  type="button"
                  className="photo-viewer-nav is-prev"
                  onClick={() => movePhotoViewer(-1)}
                >
                  ‹
                </button>
              ) : null}
              <img
                src={photoViewer.images[photoViewer.index]}
                alt={`${photoViewer.title} foto ${photoViewer.index + 1}`}
              />
              {photoViewer.images.length > 1 ? (
                <button
                  type="button"
                  className="photo-viewer-nav is-next"
                  onClick={() => movePhotoViewer(1)}
                >
                  ›
                </button>
              ) : null}
            </div>
            {photoViewer.images.length > 1 ? (
              <div className="photo-viewer-thumbs">
                {photoViewer.images.map((imageUrl, index) => (
                  <button
                    key={`viewer-${index}`}
                    type="button"
                    className={`photo-viewer-thumb ${photoViewer.index === index ? "is-active" : ""}`}
                    onClick={() => selectPhotoViewerIndex(index)}
                  >
                    <img src={imageUrl} alt={`${photoViewer.title} miniatura ${index + 1}`} />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      {!isPlatformAdmin ? (
        <nav id="nav-bottom" className={isPlatformAdmin ? "finance-nav-bottom" : ""}>
          {visiblePages.map((key) => (
            <button key={key} type="button" className={`nav-btn ${page === key ? "active" : ""}`} onClick={() => setPage(key)}>
              <span className="nb-icon">{pageMeta[key][0]}</span>
              <span className="nb-label">{pageMeta[key][1]}</span>
              {key === "chats" && unreadChatCount > 0 ? (
                <span className="nav-alert-badge">{unreadChatCount}</span>
              ) : null}
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

export default App;
