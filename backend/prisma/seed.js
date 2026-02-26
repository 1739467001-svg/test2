"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('开始初始化数据库...');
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
    const createdColleges = await Promise.all(colleges.map((name) => prisma.college.upsert({
        where: { name },
        update: {},
        create: { name },
    })));
    console.log(`创建了 ${createdColleges.length} 个学院`);
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@university.edu.cn' },
        update: {},
        create: {
            name: '系统管理员',
            email: 'admin@university.edu.cn',
            password: adminPassword,
            role: client_1.Role.SUPER_ADMIN,
        },
    });
    console.log(`创建超级管理员: ${admin.email}`);
    const supervisorPassword = await bcrypt.hash('supervisor123', 10);
    const supervisor = await prisma.user.upsert({
        where: { email: 'zhang@university.edu.cn' },
        update: {},
        create: {
            name: '张教授',
            email: 'zhang@university.edu.cn',
            password: supervisorPassword,
            role: client_1.Role.SUPERVISOR,
        },
    });
    console.log(`创建督导老师: ${supervisor.email}`);
    const instructorPassword = await bcrypt.hash('instructor123', 10);
    const instructor = await prisma.user.upsert({
        where: { email: 'li@university.edu.cn' },
        update: {},
        create: {
            name: '李博士',
            email: 'li@university.edu.cn',
            password: instructorPassword,
            role: client_1.Role.INSTRUCTOR,
            collegeId: createdColleges[9].id,
        },
    });
    console.log(`创建授课教师: ${instructor.email}`);
    const secretaryPassword = await bcrypt.hash('secretary123', 10);
    const secretary = await prisma.user.upsert({
        where: { email: 'wang@university.edu.cn' },
        update: {},
        create: {
            name: '王老师',
            email: 'wang@university.edu.cn',
            password: secretaryPassword,
            role: client_1.Role.ACADEMIC_SECRETARY,
            collegeId: createdColleges[9].id,
        },
    });
    console.log(`创建教学秘书: ${secretary.email}`);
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
    const commonProblems = [
        { content: '内容偏离大纲', category: '教学内容' },
        { content: '深度不足', category: '教学内容' },
        { content: '缺乏前沿性', category: '教学内容' },
        { content: '案例陈旧', category: '教学内容' },
        { content: '理论与实践脱节', category: '教学内容' },
        { content: '教学方法单一', category: '教学方法' },
        { content: '缺乏互动', category: '教学方法' },
        { content: '课件质量差', category: '教学方法' },
        { content: '板书不清晰', category: '教学方法' },
        { content: '实验/实践环节不足', category: '教学方法' },
        { content: '迟到/早退', category: '教师表现' },
        { content: '准备不充分', category: '教师表现' },
        { content: '语速过快/过慢', category: '教师表现' },
        { content: '缺乏热情', category: '教师表现' },
        { content: '未融入思政元素', category: '教师表现' },
        { content: '课堂秩序混乱', category: '学生管理' },
        { content: '学生出勤率低', category: '学生管理' },
        { content: '学生参与度低', category: '学生管理' },
        { content: '未有效管理手机使用', category: '学生管理' },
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
            collegeId: createdColleges[9].id,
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
            collegeId: createdColleges[18].id,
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
            collegeId: createdColleges[4].id,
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
            collegeId: createdColleges[2].id,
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
            collegeId: createdColleges[3].id,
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
//# sourceMappingURL=seed.js.map