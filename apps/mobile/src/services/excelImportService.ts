import { pick, types } from '@react-native-documents/picker';
import XLSX from 'xlsx';
import { CreateTaskRequest, Priority, TaskType } from '@zhiwo/shared';

interface TemplateRow {
  taskName?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  taskType?: unknown;
  repeatRule?: unknown;
  priority?: unknown;
  remark?: unknown;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function parseTaskType(value: unknown): TaskType {
  return value === TaskType.DEADLINE ? TaskType.DEADLINE : TaskType.REMINDER;
}

function parsePriority(value: unknown): Priority {
  return value === Priority.HIGH || value === Priority.LOW || value === Priority.MEDIUM ? value : Priority.MEDIUM;
}

function parseIso(value: unknown): string | null {
  const raw = text(value);
  if (!raw) {
    return null;
  }
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function pickExcelTasks(): Promise<CreateTaskRequest[]> {
  const [file] = await pick({ allowMultiSelection: false, type: [types.xlsx, types.xls, types.csv] });
  if (!file) {
    return [];
  }
  const response = await fetch(file.uri);
  const buffer = await response.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0] ?? ''];
  if (!sheet) {
    return [];
  }
  const rows = XLSX.utils.sheet_to_json<TemplateRow>(sheet);
  return rows
    .map((row) => ({
      taskName: text(row.taskName) ?? text(row['任务名称' as keyof TemplateRow]) ?? '',
      startTime: parseIso(row.startTime),
      endTime: parseIso(row.endTime),
      taskType: parseTaskType(row.taskType),
      repeatRule: text(row.repeatRule),
      priority: parsePriority(row.priority),
      remark: text(row.remark)
    }))
    .filter((task) => task.taskName.length > 0 && task.taskName.length <= 20);
}
