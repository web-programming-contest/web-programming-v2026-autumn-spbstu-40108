export class Course {
  constructor(courseId, title, students = []) {
    this.courseId = courseId;
    this.title = title;
    this.students = students.map((student) => ({...student}));
  }

  addStudent(student) {
    if (this.students.some((item) => item.id === student.id)) {
      return false;
    }
    this.students.push({...student});
    return true;
  }

  removeStudent(studentId) {
    const index = this.students.findIndex((item) => item.id === studentId);
    if (index === -1) {
      return false;
    }
    this.students.splice(index, 1);
    return true;
  }

  get studentCount() {
    return this.students.length;
  }
}

// Группировка: ключ — количество студентов, значение — массив курсов.
export function groupCoursesByStudentCount(courses) {
  const groups = {};
  for (const course of courses) {
    const count = course.students.length;
    if (!groups[count]) {
      groups[count] = [];
    }
    groups[count].push(course);
  }
  return groups;
}

// Уникальные студенты по id (Map даёт поиск за O(1)).
export function getUniqueStudents(courses) {
  const byId = new Map();
  for (const course of courses) {
    for (const student of course.students) {
      if (!byId.has(student.id)) {
        byId.set(student.id, {...student});
      }
    }
  }
  return [...byId.values()];
}

export function findCoursesByStudent(courses, studentId) {
  return courses.filter((course) =>
    course.students.some((student) => student.id === studentId),
  );
}

// Ключ — id курса, значение — копия списка его студентов.
export function groupStudentsByCourse(courses) {
  const result = {};
  for (const course of courses) {
    result[course.courseId] = course.students.map((student) => ({...student}));
  }
  return result;
}

export function findLargestCourses(courses) {
  if (courses.length === 0) {
    return [];
  }
  const max = Math.max(...courses.map((course) => course.students.length));
  return courses.filter((course) => course.students.length === max);
}
