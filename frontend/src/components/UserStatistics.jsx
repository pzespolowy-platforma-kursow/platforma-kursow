import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import statisticsService from "../service/statistics"
import { Bubble } from "./atoms/Bubble";
export const UserStatistics = () => {
    const [data, setData] = useState(null)
    const [error, setError] = useState(null)
    const truncate = (str) => (str.length > 10 ? `${str.substring(0, 10)}...` : str);
    useEffect(() =>  {
        async function getData(){
            try {
                const [popularityData, revenueData, summaryData] = await Promise.all([
                    statisticsService.getPopularCourses(),
                    statisticsService.getRevenueDetails(),
                    statisticsService.getCoursesSummary()
                ]);
                setData({
                    popularity : popularityData,
                    revenue : revenueData,
                    summary : summaryData
                })
            } catch (err) {
                setError('Nie udało się załadować statystyk.')
            }
        }
        getData()
    },[])
    return (
        <div className="flex flex-col p-2.5 gap-y-10">
            {error && (
                <div className="text-center text-red-500 py-4">{error}</div>
            )}
            <div className="flex justify-center gap-x-14">
                <Bubble>
                    <span>Zarobiłeś</span>
                    <span>{data && data.summary.totalRevenue || 0}</span>
                    <span>tokenów</span>
                </Bubble>
                <Bubble>
                    <span>{data && data.summary.totalStudentsNumber || 0}</span>
                    <span>uczących się</span>  
                    <span>użytkowników</span>
                </Bubble>
                <Bubble>
                    <span>{data && parseInt(data.summary.totalRevenue)/parseInt(data.summary.totalStudentsNumber) || 0}</span>
                    <span>tokenów</span>
                    <span>średniego</span>
                    <span>przychodu</span>
                </Bubble>
            </div>
            <div className="flex justify-between height=100%">
                <div className="flex justify-center flex-col w-[50%]">
                    <h4 className="flex w-full justify-center">Twoje najpopularniejsze kursy</h4>
                    <ResponsiveContainer width="100%" height={300} >
                        { data && (
                            <BarChart data={data.popularity} >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={70} tickFormatter={truncate} tick={{ fontSize: 12 }}/>
                            <YAxis label={{ value: 'Liczba użytkowników', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: '14px'} }}/>
                            <Tooltip />
                            <Bar dataKey="participators" fill="var(--color-open-know-secondary)" />
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>

                <div className="flex justify-center flex-col w-[50%]">
                    <h4 className="flex w-full justify-center">Twoje najbardziej dochodowe kursy</h4>
                    <ResponsiveContainer width="100%" height={300} >
                        { data && (
                            <BarChart data={data.revenue} >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} height={70} tick={{ fontSize: 12 }} tickFormatter={truncate}/>
                            <YAxis label={{ value: 'Przychód (tokenów)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: '14px'} }} />
                            <Tooltip />
                            <Bar dataKey="revenue" fill="var(--color-open-know-secondary)" />
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>

            </div>
        </div>
    )
}