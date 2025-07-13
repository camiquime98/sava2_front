'use client'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { Card, CardContent, Typography } from '@mui/material'

export default function PieChartCasos({ data }) {
    const chartOptions = {
        chart: {
            type: 'pie'
        },
        title: {
            text: 'Distribución de Casos por Estado'
        },
        tooltip: {
            pointFormat: '{series.name}: <b>{point.y}</b> ({point.percentage:.1f}%)'
        },
        accessibility: {
            point: {
                valueSuffix: '%'
            }
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<b>{point.name}</b>: {point.y} ({point.percentage:.1f} %)'
                }
            }
        },
        series: [
            {
                name: 'Casos',
                colorByPoint: true,
                data: data.map(({ name, value }) => ({
                    name,
                    y: value
                }))
            }
        ],
        exporting: {
            enabled: true  
        },
        exportData: {
            enabled: true  
        }
    }

    return (
        <Card sx={{ mt: 4 }}>
            <CardContent>
                <HighchartsReact highcharts={Highcharts} options={chartOptions} />
            </CardContent>
        </Card>
    )
}
