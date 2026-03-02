"use client";

import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
  type DraggableProvided,
  type DraggableStateSnapshot,
} from "@hello-pangea/dnd";
import { createPortal } from "react-dom";
import {
  Badge,
  Box,
  Button,
  Card as RadixCard,
  Dialog,
  Flex,
  Heading,
  IconButton,
  Select,
  Text,
  TextField,
  Theme,
} from "@radix-ui/themes";
import {
  indigo,
  tomato,
  amber,
  violet,
  green,
  red,
} from "@radix-ui/colors";
import { Cross2Icon, PlusIcon } from "@radix-ui/react-icons";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

type BadgeData = {
  text: string;
  color:
    | "pink"
    | "purple"
    | "indigo"
    | "cyan"
    | "orange"
    | "crimson"
    | "sky"
    | "mint"
    | "lime"
    | "yellow"
    | "amber"
    | "grass"
    | "teal"
    | "plum"
    | "violet"
    | "iris"
    | "ruby"
    | "tomato"
    | "red"
    | "brown"
    | "gold"
    | "bronze"
    | "gray";
};

type Carrier = "vivo" | "claro" | "tim";

type TaskCard = {
  id: string;
  title: string;
  phone: string;
  label: string;
  date: string;
  carrier: Carrier;
  badges: BadgeData[];
  chipInfo: string[];
  chipStatus: "active" | "inactive";
};

type Column = {
  id: string;
  title: string;
  cardIds: string[];
};

type ContainerRow = {
  id: string;
  title: string;
  created_at?: string | null;
};

type CardRow = {
  id: string;
  title: string;
  phone: string;
  label: string | null;
  carrier: Carrier | null;
  badges: BadgeData[] | null;
  chip_info: string[] | null;
  chip_status: "active" | "inactive" | null;
  container_id: string;
  created_at: string | null;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const initialCards: Record<string, TaskCard> = {
  "card-1": {
    id: "card-1",
    title: "Variaveis",
    phone: "(11) 99999-9999",
    label: "etiqueta",
    date: "Mar 3, 2020",
    carrier: "vivo",
    badges: [
      { text: "Proxy Ativa", color: "pink" },
      { text: "79", color: "purple" },
    ],
    chipInfo: [],
    chipStatus: "active",
  },
  "card-2": {
    id: "card-2",
    title: "Contato Cliente",
    phone: "(21) 98888-8888",
    label: "etiqueta",
    date: "Mar 5, 2020",
    carrier: "claro",
    badges: [
      { text: "Proxy Ativa", color: "pink" },
      { text: "12", color: "purple" },
    ],
    chipInfo: [],
    chipStatus: "inactive",
  },
};

const initialColumns: Column[] = [
  { id: "todo", title: "Todo", cardIds: ["card-1", "card-2"] },
  { id: "progress", title: "Em Progresso", cardIds: [] },
  { id: "done", title: "Concluído", cardIds: [] },
];

const getStyle = (
  style: React.CSSProperties | undefined,
  snapshot: { isDropAnimating: boolean }
): React.CSSProperties | undefined => {
  if (!snapshot.isDropAnimating) {
    return style;
  }
  return {
    ...style,
    transitionDuration: `0.001s`,
  };
};

const carrierBorderColor: Record<Carrier, string> = {
  vivo: violet.violet9,
  claro: tomato.tomato9,
  tim: indigo.indigo9,
};

const carrierLabel: Record<Carrier, string> = {
  vivo: "Vivo",
  claro: "Claro",
  tim: "Tim",
};

const badgeColors: BadgeData["color"][] = [
  "pink",
  "purple",
  "indigo",
  "cyan",
  "orange",
  "crimson",
  "sky",
  "mint",
  "lime",
  "yellow",
  "amber",
  "grass",
  "teal",
  "plum",
  "violet",
  "iris",
  "ruby",
  "tomato",
  "red",
  "brown",
  "gold",
  "bronze",
  "gray",
];

const Portal = ({ children }: { children: React.ReactNode }) => {
  if (typeof document === "undefined") return null;
  const themeRoot = document.querySelector(".radix-themes") ?? document.body;
  return createPortal(children, themeRoot);
};

interface KanbanCardProps {
  card: TaskCard;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
  expandedCardIds: Set<string>;
  toggleCardInfo: (id: string) => void;
  openModal: (id: string) => void;
  setContextMenu: (
    ctx: { cardId: string; x: number; y: number } | null
  ) => void;
}

const KanbanCard = ({
  card,
  provided,
  snapshot,
  expandedCardIds,
  toggleCardInfo,
  openModal,
  setContextMenu,
}: KanbanCardProps) => {
  return (
    <Box
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setContextMenu({
          cardId: card.id,
          x: event.clientX,
          y: event.clientY,
        });
      }}
      style={getStyle(
        {
          ...provided.draggableProps.style,
          width: snapshot.isDragging ? "300px" : "100%",
          boxSizing: "border-box",
          opacity: snapshot.isDragging ? 0.9 : 1,
          transform: snapshot.isDragging
            ? provided.draggableProps.style?.transform
            : "none",
        },
        snapshot
      )}
    >
      <RadixCard
        size="1"
        onClick={() => {
          if (!snapshot.isDragging) {
            openModal(card.id);
          }
        }}
        style={{
          cursor: "grab",
          userSelect: "none",
          background:
            "linear-gradient(135deg, #ffffff 0%, #f7f7f7 100%)",
          boxShadow:
            "0 6px 16px rgba(0, 0, 0, 0.06), inset 0 0 0 1px rgba(255, 255, 255, 0.55)",
          borderStyle: "solid",
          borderWidth: "1px",
          borderColor: carrierBorderColor[card.carrier],
          borderRadius: "16px",
          clipPath:
            "polygon(20px 0, 100% 0, 100% 100%, 0 100%, 0 20px)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Flex direction="column" gap="2">
          <Box
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "22px",
              height: "22px",
              background: "var(--gray-3)",
              clipPath: "polygon(0 0, 100% 0, 0 100%)",
              boxShadow: `1px 1px 0 0 ${
                carrierBorderColor[card.carrier]
              }`,
            }}
          />
          <Flex justify="between" align="center">
            <Flex gap="2" align="center">
              <Badge color="gray" radius="full" variant="soft">
                {card.label}
              </Badge>
              <Box
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  backgroundColor:
                    card.chipStatus === "active"
                      ? green.green9
                      : red.red9,
                  boxShadow: `0 0 6px ${
                    card.chipStatus === "active"
                      ? green.green7
                      : red.red7
                  }`,
                }}
                title={
                  card.chipStatus === "active"
                    ? "Chip Ativo"
                    : "Chip Inativo"
                }
              />
            </Flex>
            <Box
              style={{
                width: "46px",
                height: "34px",
                borderRadius: "6px",
                background: `linear-gradient(135deg, ${amber.amber6} 0%, ${amber.amber9} 100%)`,
                border: "1px solid rgba(0, 0, 0, 0.12)",
                boxShadow:
                  "inset 0 0 0 1px rgba(255, 255, 255, 0.4)",
              }}
            />
          </Flex>
          <Box>
            <Text as="div" weight="medium" size="2">
              {card.title}
            </Text>
            <Text as="div" size="1" color="gray">
              {card.phone}
            </Text>
          </Box>
          <Flex gap="2" wrap="wrap" style={{ width: "100%" }}>
            {card.badges.map((badge, i) => (
              <Badge
                key={`${card.id}-${i}`}
                color={badge.color}
                radius="medium"
                variant="soft"
                style={{ maxWidth: "100%", overflowWrap: "anywhere" }}
              >
                {badge.text}
              </Badge>
            ))}
          </Flex>
          {expandedCardIds.has(card.id) &&
            card.chipInfo.length > 0 && (
              <Flex direction="column" gap="1">
                {card.chipInfo.map((info, index) => (
                  <Text
                    key={`${card.id}-chip-${index}`}
                    size="1"
                    color="gray"
                  >
                    {info}
                  </Text>
                ))}
              </Flex>
            )}
          <Flex justify="between" align="center">
            <Text size="1" color="gray">
              {card.date}
            </Text>
            {card.chipInfo.length > 0 && (
              <Button
                variant="ghost"
                size="1"
                onClick={(event) => {
                  event.stopPropagation();
                  toggleCardInfo(card.id);
                }}
              >
                {expandedCardIds.has(card.id)
                  ? "Ocultar info"
                  : "Informações"}
              </Button>
            )}
            <Text size="1" color="gray">
              {carrierLabel[card.carrier]}
            </Text>
          </Flex>
        </Flex>
      </RadixCard>
    </Box>
  );
};

export default function Home() {
  const [cards, setCards] = useState<Record<string, TaskCard>>({});
  const [columns, setColumns] = useState<Column[]>([]);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editLabel, setEditLabel] = useState("");
  const [editBadges, setEditBadges] = useState<string[]>([""]);
  const [editChipInfo, setEditChipInfo] = useState<string[]>([""]);
  const [editChipStatus, setEditChipStatus] = useState<"active" | "inactive">("active");
  const [editCarrier, setEditCarrier] = useState<Carrier>("vivo");
  const [newColumnName, setNewColumnName] = useState("");
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
  const [columnTitleDraft, setColumnTitleDraft] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [columnSaveError, setColumnSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    cardId: string;
    x: number;
    y: number;
  } | null>(null);
  const [expandedCardIds, setExpandedCardIds] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let isActive = true;
    const loadBoard = async () => {
      const { data: containerRows } = await supabase
        .from("kanban_maturador_container")
        .select("id,title,created_at")
        .order("created_at", { ascending: true });

      let containers: ContainerRow[] = containerRows ?? [];
      if (containers.length === 0) {
        const seedContainers = initialColumns.map((column) => ({
          title: column.title,
        }));
        const { data: insertedContainers } = await supabase
          .from("kanban_maturador_container")
          .insert(seedContainers)
          .select("id,title,created_at")
          .order("created_at", { ascending: true });
        containers = insertedContainers ?? [];
      }

      const { data: fetchedCards } = await supabase
        .from("kanban_maturador_card")
        .select(
          "id,title,phone,label,carrier,badges,chip_info,chip_status,container_id,created_at"
        )
        .order("id", { ascending: true });
      let cardRows: CardRow[] = fetchedCards ?? [];

      const hasCards = cardRows.length > 0;
      if (!hasCards && containers.length > 0) {
        const containerByTitle = new Map(
          containers.map((container) => [container.title, container.id])
        );
        const seedCards = initialColumns.flatMap((column) =>
          column.cardIds.map((cardId) => {
            const card = initialCards[cardId];
            const containerId =
              containerByTitle.get(column.title) ?? containers[0].id;
            return {
              title: card.title,
              phone: card.phone,
              label: card.label,
              carrier: card.carrier,
              badges: card.badges,
              chip_info: card.chipInfo,
              chip_status: card.chipStatus,
              container_id: containerId,
            };
          })
        );
        if (seedCards.length > 0) {
          const { data: insertedCards } = await supabase
            .from("kanban_maturador_card")
            .insert(seedCards)
            .select(
              "id,title,phone,label,carrier,badges,chip_info,chip_status,container_id,created_at"
            )
            .order("id", { ascending: true });
          cardRows = insertedCards ?? [];
        }
      }

      if (!isActive) return;

      const nextColumns: Column[] = containers.map((container) => ({
        id: container.id,
        title: container.title,
        cardIds: [],
      }));
      const columnById = new Map(
        nextColumns.map((column) => [column.id, column])
      );
      const nextCards: Record<string, TaskCard> = {};

      cardRows.forEach((card) => {
        nextCards[card.id] = {
          id: card.id,
          title: card.title,
          phone: card.phone,
          label: card.label ?? "etiqueta",
          date: dateFormatter.format(new Date(card.created_at ?? Date.now())),
          carrier: card.carrier ?? "vivo",
          badges: card.badges ?? [],
          chipInfo: card.chip_info ?? [],
          chipStatus: card.chip_status ?? "active",
        };
        const column = columnById.get(card.container_id);
        if (column) {
          column.cardIds.push(card.id);
        }
      });

      setCards(nextCards);
      setColumns(nextColumns);
      setIsLoading(false);
    };
    loadBoard();
    return () => {
      isActive = false;
    };
  }, []);

  const openModal = (cardId: string) => {
    const card = cards[cardId];
    setActiveCardId(cardId);
    setIsCreatingCard(false);
    setSaveError(null);
    setEditTitle(card.title);
    setEditPhone(card.phone);
    setEditLabel(card.label);
    const badgeTexts = card.badges.map((badge) => badge.text);
    setEditBadges(badgeTexts.length ? badgeTexts : [""]);
    setEditChipInfo(card.chipInfo.length ? card.chipInfo : [""]);
    setEditChipStatus(card.chipStatus);
    setEditCarrier(card.carrier);
  };

  const closeModal = () => {
    setActiveCardId(null);
    setIsCreatingCard(false);
    setSaveError(null);
  };

  const saveCard = async () => {
    if (isSaving) return;
    setSaveError(null);
    setIsSaving(true);
    try {
      if (isCreatingCard) {
        const targetColumnId = columns[0]?.id ?? "todo";
        const badgeTexts = editBadges
          .map((text) => text.trim())
          .filter((text) => text.length > 0);
        const nextBadges: BadgeData[] = badgeTexts.map((text, index) => ({
          text,
          color: badgeColors[index % badgeColors.length],
        }));
        const nextChipInfo = editChipInfo
          .map((text) => text.trim())
          .filter((text) => text.length > 0);
        const { data: insertedCard, error } = await supabase
          .from("kanban_maturador_card")
          .insert({
            title: editTitle || "Sem título",
            phone: editPhone || "-",
            label: editLabel || "etiqueta",
            carrier: editCarrier,
            badges: nextBadges,
            chip_info: nextChipInfo,
            chip_status: editChipStatus,
            container_id: targetColumnId,
          })
          .select(
            "id,title,phone,label,carrier,badges,chip_info,chip_status,container_id,created_at"
          )
          .single();
        if (error || !insertedCard) {
          setSaveError(error?.message ?? "Falha ao criar o card");
          return;
        }
        setCards((prev) => ({
          ...prev,
          [insertedCard.id]: {
            id: insertedCard.id,
            title: insertedCard.title,
            phone: insertedCard.phone,
            label: insertedCard.label ?? "etiqueta",
            date: dateFormatter.format(
              new Date(insertedCard.created_at ?? Date.now())
            ),
            carrier: insertedCard.carrier ?? "vivo",
            badges: insertedCard.badges ?? [],
            chipInfo: insertedCard.chip_info ?? [],
            chipStatus: insertedCard.chip_status ?? "active",
          },
        }));
        setColumns((prev) =>
          prev.map((column) =>
            column.id === targetColumnId
              ? {
                  ...column,
                  cardIds: [...column.cardIds, insertedCard.id],
                }
              : column
          )
        );
        setIsCreatingCard(false);
        setActiveCardId(null);
        return;
      }

      if (!activeCardId) return;
      const badgeTexts = editBadges
        .map((text) => text.trim())
        .filter((text) => text.length > 0);
      const nextBadges: BadgeData[] = badgeTexts.map((text, index) => ({
        text,
        color: badgeColors[index % badgeColors.length],
      }));
      const nextChipInfo = editChipInfo
        .map((text) => text.trim())
        .filter((text) => text.length > 0);
      const { error } = await supabase
        .from("kanban_maturador_card")
        .update({
          title: editTitle,
          phone: editPhone,
          label: editLabel,
          carrier: editCarrier,
          badges: nextBadges,
          chip_info: nextChipInfo,
          chip_status: editChipStatus,
        })
        .eq("id", activeCardId);
      if (error) {
        setSaveError(error.message);
        return;
      }
      setCards((prev) => ({
        ...prev,
        [activeCardId]: {
          ...prev[activeCardId],
          title: editTitle,
          phone: editPhone,
          label: editLabel,
          carrier: editCarrier,
          badges: nextBadges,
          chipInfo: nextChipInfo,
          chipStatus: editChipStatus,
        },
      }));
      setActiveCardId(null);
    } finally {
      setIsSaving(false);
    }
  };

  const addColumn = () => {
    const name = newColumnName.trim();
    if (!name) return;
    const position = columns.length;
    void (async () => {
      const { data: insertedContainer } = await supabase
        .from("kanban_maturador_container")
        .insert({ title: name, position })
        .select("id,title,position")
        .single();
      if (!insertedContainer) return;
      setColumns((prev) => [
        ...prev,
        { id: insertedContainer.id, title: insertedContainer.title, cardIds: [] },
      ]);
      setNewColumnName("");
    })();
  };

  const openCreateCardModal = () => {
    setIsCreatingCard(true);
    setActiveCardId(null);
    setSaveError(null);
    setEditTitle("");
    setEditPhone("");
    setEditLabel("etiqueta");
    setEditBadges([""]);
    setEditChipInfo([""]);
    setEditChipStatus("active");
    setEditCarrier("vivo");
  };

  const startEditingColumn = (column: Column) => {
    setColumnSaveError(null);
    setEditingColumnId(column.id);
    setColumnTitleDraft(column.title);
  };

  const commitColumnTitle = async () => {
    if (!editingColumnId) return;
    const nextTitle = columnTitleDraft.trim();
    const columnId = editingColumnId;
    const currentColumn = columns.find((column) => column.id === columnId);
    if (!currentColumn) {
      setEditingColumnId(null);
      return;
    }
    if (!nextTitle) {
      setEditingColumnId(null);
      return;
    }
    setColumnSaveError(null);
    setColumns((prev) =>
      prev.map((column) =>
        column.id === columnId ? { ...column, title: nextTitle } : column
      )
    );
    setEditingColumnId(null);
    const { error } = await supabase
      .from("kanban_maturador_container")
      .update({ title: nextTitle })
      .eq("id", columnId);
    if (error) {
      setColumnSaveError(error.message);
      setColumns((prev) =>
        prev.map((column) =>
          column.id === columnId
            ? { ...column, title: currentColumn.title }
            : column
        )
      );
    }
  };

  const deleteColumn = (columnId: string) => {
    void supabase
      .from("kanban_maturador_card")
      .delete()
      .eq("container_id", columnId);
    void supabase.from("kanban_maturador_container").delete().eq("id", columnId);
    setColumns((prev) => prev.filter((column) => column.id !== columnId));
    setCards((prev) => {
      const nextCards = { ...prev };
      columns
        .find((column) => column.id === columnId)
        ?.cardIds.forEach((cardId) => {
          delete nextCards[cardId];
        });
      return nextCards;
    });
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    setColumns((prev) => {
      const sourceColumn = prev.find((col) => col.id === source.droppableId);
      const destinationColumn = prev.find(
        (col) => col.id === destination.droppableId
      );
      if (!sourceColumn || !destinationColumn) return prev;

      const nextColumns = [...prev];
      const sourceIndex = nextColumns.findIndex(
        (col) => col.id === sourceColumn.id
      );
      const destinationIndex = nextColumns.findIndex(
        (col) => col.id === destinationColumn.id
      );

      const nextSourceCardIds = [...sourceColumn.cardIds];
      nextSourceCardIds.splice(source.index, 1);
      const nextDestinationCardIds =
        sourceColumn.id === destinationColumn.id
          ? nextSourceCardIds
          : [...destinationColumn.cardIds];

      nextDestinationCardIds.splice(destination.index, 0, draggableId);

      nextColumns[sourceIndex] = {
        ...sourceColumn,
        cardIds: nextSourceCardIds,
      };
      nextColumns[destinationIndex] = {
        ...destinationColumn,
        cardIds: nextDestinationCardIds,
      };

      const updates = nextColumns.flatMap((column) =>
        column.cardIds.map((cardId, index) => {
          const card = cards[cardId];
          return {
            id: cardId,
            title: card.title,
            phone: card.phone,
            label: card.label,
            carrier: card.carrier,
            badges: card.badges,
            chip_info: card.chipInfo,
            chip_status: card.chipStatus,
            container_id: column.id,
          };
        })
      );
      void (async () => {
        const { error } = await supabase
          .from("kanban_maturador_card")
          .upsert(updates, { onConflict: "id" })
          .select("id,container_id");
        if (error) {
          console.error("Falha ao persistir ordenação:", error.message);
        }
      })();

      return nextColumns;
    });
  };



  const addBadgeField = () => {
    setEditBadges((prev) => [...prev, ""]);
  };

  const removeBadgeField = (index: number) => {
    setEditBadges((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((_, currentIndex) => currentIndex !== index);
    });
  };

  const updateBadgeField = (index: number, value: string) => {
    setEditBadges((prev) =>
      prev.map((badge, currentIndex) =>
        currentIndex === index ? value : badge
      )
    );
  };

  const addChipInfoField = () => {
    setEditChipInfo((prev) => [...prev, ""]);
  };

  const removeChipInfoField = (index: number) => {
    setEditChipInfo((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((_, currentIndex) => currentIndex !== index);
    });
  };

  const updateChipInfoField = (index: number, value: string) => {
    setEditChipInfo((prev) =>
      prev.map((info, currentIndex) => (currentIndex === index ? value : info))
    );
  };

  const toggleCardInfo = (cardId: string) => {
    setExpandedCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  };

  const deleteCardById = async (cardId: string) => {
    await supabase.from("kanban_maturador_card").delete().eq("id", cardId);
    setCards((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
    setColumns((prev) =>
      prev.map((column) => ({
        ...column,
        cardIds: column.cardIds.filter((id) => id !== cardId),
      }))
    );
  };

  const duplicateCardById = async (cardId: string) => {
    const source = cards[cardId];
    if (!source) return;
    const sourceColumnId =
      columns.find((col) => col.cardIds.includes(cardId))?.id ??
      columns[0]?.id ??
      null;
    if (!sourceColumnId) return;
    const { data: insertedCard, error } = await supabase
      .from("kanban_maturador_card")
      .insert({
        title: `${source.title} (cópia)`,
        phone: source.phone,
        label: source.label,
        carrier: source.carrier,
        badges: source.badges,
        chip_info: source.chipInfo,
        chip_status: source.chipStatus,
        container_id: sourceColumnId,
      })
      .select(
        "id,title,phone,label,carrier,badges,chip_info,chip_status,container_id,created_at"
      )
      .single();
    if (error || !insertedCard) return;
    setCards((prev) => ({
      ...prev,
      [insertedCard.id]: {
        id: insertedCard.id,
        title: insertedCard.title,
        phone: insertedCard.phone,
        label: insertedCard.label ?? "etiqueta",
        date: dateFormatter.format(
          new Date(insertedCard.created_at ?? Date.now())
        ),
        carrier: insertedCard.carrier ?? "vivo",
        badges: insertedCard.badges ?? [],
        chipInfo: insertedCard.chip_info ?? [],
        chipStatus: insertedCard.chip_status ?? "active",
      },
    }));
    setColumns((prev) =>
      prev.map((col) =>
        col.id === sourceColumnId
          ? { ...col, cardIds: [...col.cardIds, insertedCard.id] }
          : col
      )
    );
  };

  useEffect(() => {
    if (!contextMenu) return;
    const closeMenu = () => setContextMenu(null);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("click", closeMenu);
    window.addEventListener("contextmenu", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("contextmenu", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [contextMenu]);

  return (
    <Box p="6" style={{ minHeight: "100vh", backgroundColor: "var(--gray-2)" }}>
      <RadixCard size="3" style={{ marginBottom: "24px" }}>
        <Flex
          direction={{ initial: "column", sm: "row" }}
          align="center"
          justify="between"
          gap="4"
        >
          <Heading size="6">Kanban de aquecimento</Heading>
          <Flex gap="3" width={{ initial: "100%", sm: "auto" }}>
            <TextField.Root
              value={newColumnName}
              onChange={(event) => setNewColumnName(event.target.value)}
              placeholder="Nome do container"
              style={{ flex: 1 }}
            />
            <Button onClick={addColumn} variant="solid">
              <PlusIcon /> Container
            </Button>
            <Button onClick={openCreateCardModal} variant="outline">
              <PlusIcon /> Card
            </Button>
          </Flex>
        </Flex>
        {columnSaveError && (
          <Text size="2" color="red" mt="2">
            {columnSaveError}
          </Text>
        )}
      </RadixCard>

      {isLoading && (
        <Flex justify="center" align="center" style={{ height: "200px" }}>
          <Text size="3" color="gray">Carregando...</Text>
        </Flex>
      )}

      {isMounted && !isLoading && (
        <DragDropContext onDragEnd={onDragEnd}>
          <Flex gap="4" style={{ overflowX: "auto", paddingBottom: "8px" }}>
            {columns.map((column) => (
            <Droppable
              droppableId={column.id}
              key={column.id}
              renderClone={(provided, snapshot, rubric) => {
                const cardId = column.cardIds[rubric.source.index];
                if (!cardId) return <></>;
                const card = cards[cardId];
                if (!card) return <></>;
                return (
                  <Portal>
                    <Theme appearance="light" accentColor="iris" radius="large">
                      <KanbanCard
                        card={card}
                        provided={provided}
                        snapshot={snapshot}
                        expandedCardIds={expandedCardIds}
                        toggleCardInfo={toggleCardInfo}
                        openModal={openModal}
                        setContextMenu={setContextMenu}
                      />
                    </Theme>
                  </Portal>
                );
              }}
            >
              {(provided) => (
                <Box
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  minWidth="300px"
                  maxWidth="320px"
                  className="shrink-0"
                >
                  <RadixCard
                    size="2"
                    style={{
                      height: "100%",
                      backgroundColor: "var(--gray-3)",
                    }}
                  >
                    <Flex
                      justify="between"
                      align="center"
                      mb="3"
                      className="group"
                    >
                      {editingColumnId === column.id ? (
                        <TextField.Root
                          value={columnTitleDraft}
                          onChange={(event) =>
                            setColumnTitleDraft(event.target.value)
                          }
                          onBlur={commitColumnTitle}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") commitColumnTitle();
                            if (event.key === "Escape") setEditingColumnId(null);
                          }}
                          autoFocus
                        />
                      ) : (
                        <Heading
                          size="3"
                          onClick={() => startEditingColumn(column)}
                          style={{ cursor: "pointer" }}
                        >
                          {column.title}
                        </Heading>
                      )}
                      <IconButton
                        variant="ghost"
                        color="gray"
                        onClick={() => deleteColumn(column.id)}
                        style={{
                          opacity: 0,
                          transition: "opacity 0.2s",
                        }}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Cross2Icon />
                      </IconButton>
                    </Flex>

                    <Flex direction="column" gap="3">
                      {column.cardIds.map((cardId, index) => {
                        const card = cards[cardId];
                        return (
                          <Draggable
                            draggableId={card.id}
                            index={index}
                            key={card.id}
                          >
                            {(dragProvided, snapshot) => (
                              <KanbanCard
                                card={card}
                                provided={dragProvided}
                                snapshot={snapshot}
                                expandedCardIds={expandedCardIds}
                                toggleCardInfo={toggleCardInfo}
                                openModal={openModal}
                                setContextMenu={setContextMenu}
                              />
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </Flex>
                  </RadixCard>
                </Box>
              )}
            </Droppable>
          ))}
        </Flex>
      </DragDropContext>
      )}

      <Dialog.Root
        open={!!activeCardId || isCreatingCard}
        onOpenChange={(open) => !open && closeModal()}
      >
        <Dialog.Content maxWidth="450px">
          <Dialog.Title>
            {isCreatingCard ? "Novo card" : "Informações do chip"}
          </Dialog.Title>
          <Flex direction="column" gap="3">
            <Flex align="center" justify="between">
              <Text as="div" size="2" weight="bold">
                Status do Chip
              </Text>
              <Flex gap="3" align="center">
                <Text
                  size="2"
                  weight="bold"
                  style={{
                    color:
                      editChipStatus === "active" ? green.green11 : red.red11,
                  }}
                >
                  {editChipStatus === "active" ? "ATIVO" : "INATIVO"}
                </Text>
                <Box
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    backgroundColor:
                      editChipStatus === "active" ? green.green9 : red.red9,
                    boxShadow: `0 0 8px ${
                      editChipStatus === "active" ? green.green7 : red.red7
                    }`,
                  }}
                />
                <Button
                  variant="soft"
                  size="1"
                  color={editChipStatus === "active" ? "red" : "green"}
                  onClick={() =>
                    setEditChipStatus((prev) =>
                      prev === "active" ? "inactive" : "active"
                    )
                  }
                >
                  {editChipStatus === "active" ? "Desativar" : "Ativar"}
                </Button>
              </Flex>
            </Flex>
            <label>
              <Text as="div" size="2" mb="1" weight="bold">
                Título
              </Text>
              <TextField.Root
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </label>
            <label>
              <Text as="div" size="2" mb="1" weight="bold">
                Telefone
              </Text>
              <TextField.Root
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
              />
            </label>
            <label>
              <Text as="div" size="2" mb="1" weight="bold">
                Etiqueta
              </Text>
              <TextField.Root
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
              />
            </label>
            <label>
              <Text as="div" size="2" mb="1" weight="bold">
                Operadora
              </Text>
              <Select.Root
                value={editCarrier}
                onValueChange={(value) => setEditCarrier(value as Carrier)}
              >
                <Select.Trigger />
                <Select.Content>
                  <Select.Item value="vivo">Vivo</Select.Item>
                  <Select.Item value="claro">Claro</Select.Item>
                  <Select.Item value="tim">Tim</Select.Item>
                </Select.Content>
              </Select.Root>
            </label>
            <Flex direction="column" gap="3">
              {editBadges.map((badge, index) => (
                <Box key={`badge-${index}`}>
                  {editBadges.length > 1 && index > 0 && (
                    <Button
                      variant="soft"
                      color="gray"
                      onClick={() => removeBadgeField(index)}
                      mb="2"
                    >
                      Remover
                    </Button>
                  )}
                  <label>
                    <Text as="div" size="2" mb="1" weight="bold">
                      Badge {index + 1}
                    </Text>
                    <TextField.Root
                      value={badge}
                      onChange={(e) => updateBadgeField(index, e.target.value)}
                    />
                  </label>
                </Box>
              ))}
              <Button variant="soft" color="gray" onClick={addBadgeField}>
                Adicionar badge
              </Button>
            </Flex>
            <Flex direction="column" gap="3">
              {editChipInfo.map((info, index) => (
                <Box key={`chip-info-${index}`}>
                  {editChipInfo.length > 1 && index > 0 && (
                    <Button
                      variant="soft"
                      color="gray"
                      onClick={() => removeChipInfoField(index)}
                      mb="2"
                    >
                      Remover
                    </Button>
                  )}
                  <label>
                    <Text as="div" size="2" mb="1" weight="bold">
                      Informação do chip {index + 1}
                    </Text>
                    <TextField.Root
                      value={info}
                      onChange={(e) => updateChipInfoField(index, e.target.value)}
                    />
                  </label>
                </Box>
              ))}
              <Button variant="soft" color="gray" onClick={addChipInfoField}>
                Adicionar informação do chip
              </Button>
            </Flex>
          </Flex>

          {saveError && (
            <Text size="2" color="red">
              {saveError}
            </Text>
          )}

          <Flex gap="3" mt="4" justify="end">
            <Dialog.Close>
              <Button variant="soft" color="gray">
                Cancelar
              </Button>
            </Dialog.Close>
            <Button onClick={saveCard} disabled={isSaving}>
              {isCreatingCard ? "Adicionar" : "Salvar"}
            </Button>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
      {contextMenu && (
        <Box
          style={{
            position: "fixed",
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 50,
          }}
        >
          <RadixCard size="1">
            <Flex direction="column" gap="2">
              <Button
                variant="ghost"
                color="red"
                onClick={() => {
                  void deleteCardById(contextMenu.cardId);
                  setContextMenu(null);
                }}
              >
                Excluir card
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  void duplicateCardById(contextMenu.cardId);
                  setContextMenu(null);
                }}
              >
                Duplicar card
              </Button>
            </Flex>
          </RadixCard>
        </Box>
      )}
    </Box>
  );
}
