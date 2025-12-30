import {
  AcademicCapIcon,
  CircleStackIcon,
  ChartBarIcon,
  TrashIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";
import { useSelector } from "react-redux";
import PrimaryButton from "./PrimaryButton";

const coursesTableHeaders = [
  "Nazwa kursu",
  "Data utworzenia",
  "Kategoria",
  "Liczba uczestników",
];

/* =======================
   MOJE KURSY
======================= */
const MyCourses = () => {
  const courses = useSelector((state) => state.courses);

  return (
    <div>
      <h2 className="font-medium text-gray-700">Moje kursy</h2>

      <div className="grid grid-cols-2 my-8">
        <input
          placeholder="Szukaj"
          className="block rounded-md px-3 py-1.5 bg-open-know-tertiary text-gray-700"
        />

        <div className="flex justify-end">
          <PrimaryButton href="/dashboard/#">Utwórz kurs</PrimaryButton>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            {coursesTableHeaders.map((header) => (
              <th
                key={header}
                className="bg-open-know-secondary text-white px-2.5 py-2"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {(courses ?? []).map((course) => (
            <tr key={course.id}>
              <td className="px-2.5 py-2">{course.name}</td>
              <td className="px-2.5 py-2">{course.created_at}</td>
              <td className="px-2.5 py-2">{course.category ?? "-"}</td>
              <td className="px-2.5 py-2">{course.membersCount ?? 0}</td>
              <td className="px-2.5 py-2">
                <div className="flex gap-2">
                  <TrashIcon className="h-6 w-6 cursor-pointer" />
                  <PencilIcon className="h-6 w-6 cursor-pointer" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* =======================
   AKTYWNE KURSY
======================= */
const ActiveCourseBlock = ({ course }) => (
  <div className="bg-open-know-secondary text-white p-4 rounded-md">
    <div className="text-center">{course.name}</div>
    <div className="mt-4 text-center">
      <PrimaryButton>Kontynuuj naukę</PrimaryButton>
    </div>
  </div>
);

const ActiveCourses = () => {
  const user = useSelector((state) => state.user);
  const courses = useSelector((state) => state.courses);

  return (
    <div className="text-gray-700">
      <h1 className="text-xl font-medium">
        Miło Cię widzieć, {user?.email}
      </h1>

      <div className="my-4">
        {(courses ?? []).map((course) => (
          <span
            key={course.id}
            className="inline-block bg-open-know-primary text-white px-4 py-2 rounded-full m-1"
          >
            {course.name}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(courses ?? []).map((course) => (
          <ActiveCourseBlock key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
};

/* =======================
   MENU
======================= */
const Statistics = () => null;

const menuItems = [
  {
    label: "Aktywne kursy",
    icon: <AcademicCapIcon className="h-6 w-6" />,
    component: <ActiveCourses />,
  },
  {
    label: "Moje kursy",
    icon: <CircleStackIcon className="h-6 w-6" />,
    component: <MyCourses />,
  },
  {
    label: "Statystyki",
    icon: <ChartBarIcon className="h-6 w-6" />,
    component: <Statistics />,
  },
];

const MenuItem = ({ item, onClick }) => (
  <div onClick={onClick} className="px-4 py-2 cursor-pointer">
    <div className="flex gap-4 font-bold">
      {item.icon}
      {item.label}
    </div>
  </div>
);

/* =======================
   DASHBOARD
======================= */
const UserDashboard = () => {
  const [selectedItem, setSelectedItem] = useState(menuItems[0]);

  return (
    <div className="flex h-[90vh] gap-4 p-4">
      <div className="w-1/5 border p-4 rounded-md">
        {menuItems.map((item) => (
          <div
            key={item.label}
            className={
              item === selectedItem
                ? "text-open-know-secondary underline"
                : "text-gray-700"
            }
          >
            <MenuItem item={item} onClick={() => setSelectedItem(item)} />
          </div>
        ))}
      </div>

      <div className="w-4/5 border p-4 rounded-md">
        {selectedItem.component}
      </div>
    </div>
  );
};

export default UserDashboard;
