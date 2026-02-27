import { useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const FILTERS = ["Todas", "Activas", "Completadas", "Vencidas"];

const PRIORITY_COLORS = {
  alta: "#ff3b3b",
  media: "#ffb800",
  baja: "#00e5a0",
};

// Helpers de fecha 
const hoy = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const parsearFecha = (str) => {
  if (!str) return null;
  const [dd, mm, yyyy] = str.split("/");
  if (!dd || !mm || !yyyy || yyyy.length < 4) return null;
  const fecha = new Date(`${yyyy}-${mm}-${dd}`);
  return isNaN(fecha.getTime()) ? null : fecha;
};

const estaVencida = (dueDate) => {
  const fecha = parsearFecha(dueDate);
  if (!fecha) return false;
  const hoyObj = new Date();
  hoyObj.setHours(0, 0, 0, 0);
  return fecha < hoyObj;
};

const formatearFecha = (dueDate) => {
  const fecha = parsearFecha(dueDate);
  if (!fecha) return dueDate;
  return fecha.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


export default function TodoApp() {
  const [tasks, setTasks] = useState([
    { id: 1, text: "Diseñar la arquitectura del proyecto", done: false, priority: "alta",  dueDate: "20/02/2026" },
    { id: 2, text: "Revisar el código del sprint anterior", done: true,  priority: "media", dueDate: "25/02/2026" },
    { id: 3, text: "Documentar los endpoints de la API",   done: false, priority: "baja",  dueDate: "15/03/2026" },
  ]);
  const [input,     setInput]     = useState("");
  const [dueDate,   setDueDate]   = useState("");
  const [priority,  setPriority]  = useState("media");
  const [filter,    setFilter]    = useState("Todas");
  const [editingId, setEditingId] = useState(null);
  const [editText,  setEditText]  = useState("");
  const inputRef = useRef(null);

  const addTask = () => {
    if (!input.trim()) return;
    setTasks([
      ...tasks,
      {
        id: Date.now(),
        text: input.trim(),
        done: false,
        priority,
        dueDate: dueDate.trim() || null,
      },
    ]);
    setInput("");
    setDueDate("");
    inputRef.current?.focus();
  };

  const toggleTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) =>
    setTasks(tasks.filter((t) => t.id !== id));

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    setTasks(tasks.map((t) =>
      t.id === id ? { ...t, text: editText.trim() } : t
    ));
    setEditingId(null);
  };

  const filtered = tasks.filter((t) => {
    if (filter === "Activas")    return !t.done;
    if (filter === "Completadas") return t.done;
    if (filter === "Vencidas")   return !t.done && estaVencida(t.dueDate);
    return true;
  });

  const remaining = tasks.filter((t) => !t.done).length;
  const vencidas  = tasks.filter((t) => !t.done && estaVencida(t.dueDate)).length;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.badge}>SISTEMA_TAREAS</Text>
          <Text style={styles.title}>
            TODO<Text style={styles.dot}>.</Text>
          </Text>
          <Text style={styles.remaining}>
            {remaining} {remaining === 1 ? "tarea pendiente" : "tareas pendientes"}
            {vencidas > 0 && (
              <Text style={styles.vencidasBadge}>
                {"  "}⚠ {vencidas} vencida{vencidas > 1 ? "s" : ""}
              </Text>
            )}
          </Text>
        </View>

        {/* ── Input ── */}
        <View style={styles.inputArea}>
          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={addTask}
              placeholder="Nueva tarea..."
              placeholderTextColor="#555"
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addBtn} onPress={addTask}>
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Campo de fecha */}
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>VENCE:</Text>
            <TextInput
              style={styles.dateInput}
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="DD/MM/AAAA  (opcional)"
              placeholderTextColor="#444"
              keyboardType="numeric"
              maxLength={10}
            />
          </View>

          {/* Selector de prioridad */}
          <View style={styles.priorityRow}>
            <Text style={styles.priorityLabel}>PRIORIDAD:</Text>
            {Object.entries(PRIORITY_COLORS).map(([key, color]) => (
              <TouchableOpacity
                key={key}
                onPress={() => setPriority(key)}
                style={[
                  styles.priorityBtn,
                  { borderColor: color },
                  priority === key && { backgroundColor: color },
                ]}
              >
                <Text style={[
                  styles.priorityBtnText,
                  { color: priority === key ? "#000" : color },
                ]}>
                  {key.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Filtros ── */}
        <View style={styles.filtersRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            >
              <Text style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
                f === "Vencidas" && styles.filterTextVencidas,
                f === "Vencidas" && filter === f && styles.filterTextVencidasActive,
              ]}>
                {f.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Lista de tareas ── */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <Text style={styles.empty}>— sin tareas —</Text>
          }
          renderItem={({ item: task }) => {
            const vencida = !task.done && estaVencida(task.dueDate);
            return (
              <View style={[
                styles.taskItem,
                { borderLeftColor: PRIORITY_COLORS[task.priority] },
                task.done && styles.taskDone,
                vencida && styles.taskVencida,
              ]}>

                {/* Checkbox */}
                <TouchableOpacity
                  onPress={() => toggleTask(task.id)}
                  style={[styles.checkbox, task.done && styles.checkboxDone]}
                >
                  {task.done && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>

                {/* Texto + fecha */}
                <View style={styles.taskContent}>
                  {editingId === task.id ? (
                    <TextInput
                      autoFocus
                      style={styles.editInput}
                      value={editText}
                      onChangeText={setEditText}
                      onSubmitEditing={() => saveEdit(task.id)}
                      onBlur={() => saveEdit(task.id)}
                      returnKeyType="done"
                    />
                  ) : (
                    <Text
                      style={[styles.taskText, task.done && styles.taskTextDone]}
                      onLongPress={() => !task.done && startEdit(task)}
                    >
                      {task.text}
                    </Text>
                  )}

                  {/* Fecha de vencimiento */}
                  {task.dueDate && (
                    <Text style={[
                      styles.dueDate,
                      vencida && styles.dueDateVencida,
                    ]}>
                      {vencida ? "⚠ venció " : "⏱ vence "}
                      {formatearFecha(task.dueDate)}
                    </Text>
                  )}
                </View>

                {/* Acciones */}
                {!task.done && (
                  <TouchableOpacity onPress={() => startEdit(task)}>
                    <Text style={styles.actionBtn}>✎</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => deleteTask(task.id)}>
                  <Text style={styles.deleteBtn}>×</Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />

        {/* ── Footer ── */}
        {tasks.length > 0 && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {tasks.filter((t) => t.done).length}/{tasks.length} completadas
            </Text>
            {tasks.some((t) => t.done) && (
              <TouchableOpacity
                onPress={() => setTasks(tasks.filter((t) => !t.done))}
              >
                <Text style={styles.clearBtn}>LIMPIAR COMPLETADAS</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: "#0a0a0a" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },

  // Header
  header:    { marginBottom: 24 },
  badge:     { fontSize: 10, letterSpacing: 4, color: "#00e5a0", fontWeight: "700", marginBottom: 4 },
  title:     { fontSize: 40, fontWeight: "900", color: "#f0f0f0", lineHeight: 44 },
  dot:       { color: "#00e5a0" },
  remaining: { marginTop: 6, color: "#444", fontSize: 13 },
  vencidasBadge: { color: "#ff3b3b", fontWeight: "700" },

  // Input area
  inputArea:  { backgroundColor: "#111", borderWidth: 1, borderColor: "#222", borderRadius: 4, padding: 14, marginBottom: 8 },
  inputRow:   { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  input:      { flex: 1, color: "#f0f0f0", fontSize: 14, borderBottomWidth: 1, borderBottomColor: "#333", paddingVertical: 6 },
  addBtn:     { backgroundColor: "#00e5a0", width: 36, height: 36, borderRadius: 4, alignItems: "center", justifyContent: "center", marginLeft: 10 },
  addBtnText: { color: "#000", fontSize: 22, fontWeight: "900", lineHeight: 26 },

  // Fecha
  dateRow:   { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  dateLabel: { color: "#444", fontSize: 10, letterSpacing: 2, marginRight: 8 },
  dateInput: { flex: 1, color: "#f0f0f0", fontSize: 13, borderBottomWidth: 1, borderBottomColor: "#333", paddingVertical: 4 },

  // Prioridad
  priorityRow:     { flexDirection: "row", alignItems: "center", gap: 6 },
  priorityLabel:   { color: "#444", fontSize: 10, letterSpacing: 2, marginRight: 4 },
  priorityBtn:     { borderWidth: 1, borderRadius: 3, paddingHorizontal: 10, paddingVertical: 3 },
  priorityBtnText: { fontSize: 9, fontWeight: "700", letterSpacing: 1 },

  // Filtros
  filtersRow:           { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#1a1a1a", marginBottom: 12 },
  filterBtn:            { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: "transparent", marginBottom: -1 },
  filterBtnActive:      { borderBottomColor: "#00e5a0" },
  filterText:           { color: "#444", fontSize: 10, fontWeight: "700", letterSpacing: 2 },
  filterTextActive:     { color: "#00e5a0" },
  filterTextVencidas:   { color: "#662222" },
  filterTextVencidasActive: { color: "#ff3b3b" },

  // Lista
  empty: { color: "#333", textAlign: "center", paddingVertical: 40, fontSize: 13 },

  taskItem:    { backgroundColor: "#0f0f0f", borderWidth: 1, borderColor: "#1a1a1a", borderLeftWidth: 3, borderRadius: 3, padding: 12, flexDirection: "row", alignItems: "center", marginBottom: 4, gap: 10 },
  taskDone:    { opacity: 0.45 },
  taskVencida: { borderColor: "#3a1a1a" },

  // Checkbox
  checkbox:     { width: 20, height: 20, borderWidth: 1, borderColor: "#333", borderRadius: 3, alignItems: "center", justifyContent: "center" },
  checkboxDone: { backgroundColor: "#00e5a0", borderColor: "#00e5a0" },
  checkmark:    { color: "#000", fontSize: 11, fontWeight: "900" },

  // Texto de tarea
  taskContent:   { flex: 1 },
  taskText:      { color: "#ccc", fontSize: 13 },
  taskTextDone:  { textDecorationLine: "line-through", color: "#444" },
  editInput:     { color: "#f0f0f0", fontSize: 13, borderBottomWidth: 1, borderBottomColor: "#00e5a0" },

  // Fecha en tarea
  dueDate:        { fontSize: 10, color: "#555", marginTop: 3, letterSpacing: 0.5 },
  dueDateVencida: { color: "#ff3b3b", fontWeight: "700" },

  // Acciones
  actionBtn: { color: "#444", fontSize: 15, paddingHorizontal: 4 },
  deleteBtn:  { color: "#444", fontSize: 18, paddingHorizontal: 4 },

  // Footer
  footer:     { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: "#1a1a1a", paddingVertical: 14, marginTop: 8 },
  footerText: { color: "#333", fontSize: 11, letterSpacing: 1 },
  clearBtn:   { color: "#444", fontSize: 11, letterSpacing: 1 },
});