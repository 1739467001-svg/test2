import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, Select, Button, Space, Typography, Modal, Descriptions, message, Spin,
} from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { coursesApi, supervisionsApi, collegesApi } from '../../api';
import { getCurrentSemester, getCurrentWeek, getDayName, getWeekTypeName } from '../../utils';
import type { Course, College } from '../../types';

const { Title, Text } = Typography;

const timeSlots = ['1-2', '3-4', '5-6', '7-8', '9-10', '11-12'];
const days = [1, 2, 3, 4, 5, 6, 7];

const CalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [weekNumber, setWeekNumber] = useState(getCurrentWeek());
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filters, setFilters] = useState({
    collegeId: undefined as string | undefined,
    campus: undefined as string | undefined,
  });

  const { academicYear, semester } = getCurrentSemester();

  useEffect(() => {
    collegesApi.getAll().then(setColleges).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const data = await coursesApi.getCalendar({
          academicYear,
          semester,
          weekNumber,
          ...filters,
        });
        setCourses(data);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [academicYear, semester, weekNumber, filters]);

  const getCoursesBySlot = (day: number, slot: string) => {
    return courses.filter(
      (c) => c.dayOfWeek === day && c.timeSlot === slot
    );
  };

  const handleSelectCourse = async () => {
    if (!selectedCourse) return;
    try {
      await supervisionsApi.create({
        courseId: selectedCourse.id,
        weekNumber,
      });
      message.success('选课成功，请及时完成评价');
      setModalVisible(false);
      navigate('/supervisor/evaluations');
    } catch (error: any) {
      message.error(error.message || '选课失败');
    }
  };

  const getCourseColor = (course: Course) => {
    const colors = ['#e6f7ff', '#f6ffed', '#fff7e6', '#fff1f0', '#f9f0ff'];
    const index = course.collegeId.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>课程日历</Title>
        <Space>
          <Select
            placeholder="选择学院"
            allowClear
            style={{ width: 180 }}
            value={filters.collegeId}
            onChange={(v) => setFilters({ ...filters, collegeId: v })}
            options={colleges.map((c) => ({ label: c.name, value: c.id }))}
          />
          <Select
            placeholder="选择校区"
            allowClear
            style={{ width: 120 }}
            value={filters.campus}
            onChange={(v) => setFilters({ ...filters, campus: v })}
            options={[
              { label: '下沙校区', value: '下沙校区' },
              { label: '教工路校区', value: '教工路校区' },
            ]}
          />
        </Space>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button icon={<LeftOutlined />} onClick={() => setWeekNumber(Math.max(1, weekNumber - 1))} />
            <Text strong style={{ fontSize: 16, minWidth: 120, textAlign: 'center', display: 'inline-block' }}>
              第 {weekNumber} 周
            </Text>
            <Button icon={<RightOutlined />} onClick={() => setWeekNumber(Math.min(20, weekNumber + 1))} />
          </Space>
          <Text type="secondary">{academicYear} {semester}</Text>
        </div>
      </Card>

      <Spin spinning={loading}>
        <Card bodyStyle={{ padding: 0, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ background: '#fafafa' }}>
                <th style={{ width: 80, padding: 12, borderBottom: '1px solid #f0f0f0' }}>节次</th>
                {days.map((day) => (
                  <th key={day} style={{ padding: 12, borderBottom: '1px solid #f0f0f0', borderLeft: '1px solid #f0f0f0' }}>
                    {getDayName(day)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((slot) => (
                <tr key={slot}>
                  <td style={{ padding: 12, textAlign: 'center', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
                    <Text type="secondary">{slot}节</Text>
                  </td>
                  {days.map((day) => {
                    const slotCourses = getCoursesBySlot(day, slot);
                    return (
                      <td
                        key={day}
                        style={{
                          padding: 4,
                          borderBottom: '1px solid #f0f0f0',
                          borderLeft: '1px solid #f0f0f0',
                          verticalAlign: 'top',
                          height: 100,
                        }}
                      >
                        {slotCourses.map((course) => (
                          <div
                            key={course.id}
                            onClick={() => {
                              setSelectedCourse(course);
                              setModalVisible(true);
                            }}
                            style={{
                              padding: 8,
                              marginBottom: 4,
                              borderRadius: 4,
                              background: getCourseColor(course),
                              cursor: 'pointer',
                              fontSize: 12,
                            }}
                          >
                            <div style={{ fontWeight: 500, marginBottom: 2 }}>{course.name}</div>
                            <div style={{ color: '#666' }}>{course.instructorName}</div>
                            <div style={{ color: '#999' }}>{course.location}</div>
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Spin>

      <Modal
        title="课程详情"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>取消</Button>,
          <Button key="select" type="primary" onClick={handleSelectCourse}>选择听课</Button>,
        ]}
        width={600}
      >
        {selectedCourse && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="课程名称" span={2}>{selectedCourse.name}</Descriptions.Item>
            <Descriptions.Item label="授课教师">{selectedCourse.instructorName}</Descriptions.Item>
            <Descriptions.Item label="开课学院">{selectedCourse.college.name}</Descriptions.Item>
            <Descriptions.Item label="上课时间">
              {getDayName(selectedCourse.dayOfWeek)} 第{selectedCourse.timeSlot}节
            </Descriptions.Item>
            <Descriptions.Item label="上课地点">{selectedCourse.location}</Descriptions.Item>
            <Descriptions.Item label="校区">{selectedCourse.campus}</Descriptions.Item>
            <Descriptions.Item label="课程性质">{selectedCourse.property}</Descriptions.Item>
            <Descriptions.Item label="周次">
              {selectedCourse.weekPattern} ({getWeekTypeName(selectedCourse.weekType)})
            </Descriptions.Item>
            <Descriptions.Item label="选课人数">{selectedCourse.studentCount}人</Descriptions.Item>
            <Descriptions.Item label="学生专业" span={2}>{selectedCourse.studentMajor}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default CalendarPage;
