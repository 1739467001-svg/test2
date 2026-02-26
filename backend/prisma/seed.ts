import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据库...');

  // 创建学院
  const colleges = [
    '工商管理学院（MBA学院）',
    '经济学院',
    '金融学院（浙商资产管理学院）',
    '统计与数据科学学院',
    '会计学院',
    '旅游与城乡规划学院',
    '法学院（知识产权学院）',
    '食品与生物工程学院',
    '信息与电子工程学院',
    '计算机科学与技术学院',
    '马克思主义学院',
    '公共管理学院',
    '外国语学院',
    '东方语言与哲学学院',
    '艺术设计学院',
    '环境科学与工程学院',
    '人文与传播学院',
    '管理工程与电子商务学院（跨境电商学院）',
    '萨塞克斯人工智能学院',
    '英贤慈善学院',
    '稻盛商学院',
  ];

  const createdColleges = await Promise.all(
    colleges.map((name) =>
      prisma.college.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );
  console.log(`创建了 ${createdColleges.length} 个学院`);

  // 创建超级管理员
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@university.edu.cn' },
    update: {},
    create: {
      name: '系统管理员',
      email: 'admin@university.edu.cn',
      password: adminPassword,
      role: Role.SUPER_ADMIN,
    },
  });
  console.log(`创建超级管理员: ${admin.email}`);

  // 创建测试督导老师
  const supervisorPassword = await bcrypt.hash('supervisor123', 10);
  const supervisor = await prisma.user.upsert({
    where: { email: 'zhang@university.edu.cn' },
    update: {},
    create: {
      name: '张教授',
      email: 'zhang@university.edu.cn',
      password: supervisorPassword,
      role: Role.SUPERVISOR,
    },
  });
  console.log(`创建督导老师: ${supervisor.email}`);

  // 创建测试授课教师
  const instructorPassword = await bcrypt.hash('instructor123', 10);
  const instructor = await prisma.user.upsert({
    where: { email: 'li@university.edu.cn' },
    update: {},
    create: {
      name: '李博士',
      email: 'li@university.edu.cn',
      password: instructorPassword,
      role: Role.INSTRUCTOR,
      collegeId: createdColleges[9].id, // 计算机科学与技术学院
    },
  });
  console.log(`创建授课教师: ${instructor.email}`);

  // 创建测试教学秘书
  const secretaryPassword = await bcrypt.hash('secretary123', 10);
  const secretary = await prisma.user.upsert({
    where: { email: 'wang@university.edu.cn' },
    update: {},
    create: {
      name: '王老师',
      email: 'wang@university.edu.cn',
      password: secretaryPassword,
      role: Role.ACADEMIC_SECRETARY,
      collegeId: createdColleges[9].id, // 计算机科学与技术学院
    },
  });
  console.log(`创建教学秘书: ${secretary.email}`);

  // 创建学期任务配置
  const semesterTask = await prisma.semesterTask.upsert({
    where: {
      academicYear_semester: {
        academicYear: '2025-2026',
        semester: '第二学期',
      },
    },
    update: {},
    create: {
      academicYear: '2025-2026',
      semester: '第二学期',
      taskCount: 9,
    },
  });
  console.log(`创建学期任务配置: ${semesterTask.academicYear} ${semesterTask.semester}`);

  // 创建常见问题
  const commonProblems = [
    // 教学内容
    { content: '内容偏离大纲', category: '教学内容' },
    { content: '深度不足', category: '教学内容' },
    { content: '缺乏前沿性', category: '教学内容' },
    { content: '案例陈旧', category: '教学内容' },
    { content: '理论与实践脱节', category: '教学内容' },
    // 教学方法
    { content: '教学方法单一', category: '教学方法' },
    { content: '缺乏互动', category: '教学方法' },
    { content: '课件质量差', category: '教学方法' },
    { content: '板书不清晰', category: '教学方法' },
    { content: '实验/实践环节不足', category: '教学方法' },
    // 教师表现
    { content: '迟到/早退', category: '教师表现' },
    { content: '准备不充分', category: '教师表现' },
    { content: '语速过快/过慢', category: '教师表现' },
    { content: '缺乏热情', category: '教师表现' },
    { content: '未融入思政元素', category: '教师表现' },
    // 学生管理
    { content: '课堂秩序混乱', category: '学生管理' },
    { content: '学生出勤率低', category: '学生管理' },
    { content: '学生参与度低', category: '学生管理' },
    { content: '未有效管理手机使用', category: '学生管理' },
    // 教学设施
    { content: '多媒体设备故障', category: '教学设施' },
    { content: '教室环境差', category: '教学设施' },
    { content: '座位不足', category: '教学设施' },
  ];

  for (const problem of commonProblems) {
    await prisma.commonProblem.upsert({
      where: { content: problem.content },
      update: {},
      create: problem,
    });
  }
  console.log(`创建了 ${commonProblems.length} 个常见问题`);

  // 创建测试课程
  // 学院索引: 0-工商管理, 1-经济, 2-金融, 3-统计与数据科学, 4-会计, 5-旅游, 6-法学, 7-食品, 8-信息与电子, 9-计算机, 10-马克思, 11-公共管理, 12-外国语, 13-东方语言, 14-艺术设计, 15-环境, 16-人文, 17-管理工程, 18-萨塞克斯AI, 19-英贤慈善, 20-稻盛商学院
  const testCourses = [
    {
      academicYear: '2025-2026',
      semester: '第二学期',
      name: '高级算法设计与分析',
      property: '学位必修课',
      location: '教学楼A-301',
      classNumber: 'CS2025-01',
      instructorName: '李博士',
      campus: '下沙校区',
      dayOfWeek: 1,
      weekType: 'ALL',
      weekPattern: '1-16',
      timeSlot: '1-2',
      studentMajor: '计算机科学与技术',
      studentCount: 35,
      collegeId: createdColleges[9].id, // 计算机科学与技术学院
    },
    {
      academicYear: '2025-2026',
      semester: '第二学期',
      name: '人工智能导论',
      property: '学位选修课',
      location: '教学楼B-201',
      classNumber: 'AI2025-01',
      instructorName: '王教授',
      campus: '下沙校区',
      dayOfWeek: 2,
      weekType: 'ALL',
      weekPattern: '1-16',
      timeSlot: '3-4',
      studentMajor: '人工智能',
      studentCount: 42,
      collegeId: createdColleges[18].id, // 萨塞克斯人工智能学院
    },
    {
      academicYear: '2025-2026',
      semester: '第二学期',
      name: '高级财务管理',
      property: '学位必修课',
      location: '教学楼A-401',
      classNumber: 'ACC2025-01',
      instructorName: '赵老师',
      campus: '下沙校区',
      dayOfWeek: 3,
      weekType: 'ODD',
      weekPattern: '1-15',
      timeSlot: '5-6',
      studentMajor: '会计学',
      studentCount: 38,
      collegeId: createdColleges[4].id, // 会计学院
    },
    {
      academicYear: '2025-2026',
      semester: '第二学期',
      name: '金融工程',
      property: '学位必修课',
      location: '教学楼C-101',
      classNumber: 'FIN2025-01',
      instructorName: '刘教授',
      campus: '下沙校区',
      dayOfWeek: 4,
      weekType: 'ALL',
      weekPattern: '1-16',
      timeSlot: '1-2',
      studentMajor: '金融学',
      studentCount: 45,
      collegeId: createdColleges[2].id, // 金融学院
    },
    {
      academicYear: '2025-2026',
      semester: '第二学期',
      name: '统计学习方法',
      property: '学位必修课',
      location: '教学楼D-201',
      classNumber: 'STAT2025-01',
      instructorName: '陈教授',
      campus: '下沙校区',
      dayOfWeek: 5,
      weekType: 'ALL',
      weekPattern: '1-16',
      timeSlot: '3-4',
      studentMajor: '数据科学',
      studentCount: 30,
      collegeId: createdColleges[3].id, // 统计与数据科学学院
    },
  ];

  for (const course of testCourses) {
    await prisma.course.create({ data: course });
  }
  console.log(`创建了 ${testCourses.length} 门测试课程`);

  console.log('数据库初始化完成！');
  console.log('\n测试账号:');
  console.log('超级管理员: admin@university.edu.cn / admin123');
  console.log('督导老师: zhang@university.edu.cn / supervisor123');
  console.log('授课教师: li@university.edu.cn / instructor123');
  console.log('教学秘书: wang@university.edu.cn / secretary123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
