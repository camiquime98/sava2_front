'use client'
import { Card, CardContent, Typography, Button, Box, Grid } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useRouter } from 'next/navigation'

export default function StatusCard({ icon: Icon, count, label, eca_id, startDate, endDate }) {

    const router = useRouter()

    const handleVerDetalles = () => {
        const start = startDate.toISOString().split('T')[0]
        const end = endDate.toISOString().split('T')[0]

        const url = `/administrador_casos/listados?idState=${eca_id}&startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`
        router.push(url)
    }

    return (
        <Card sx={{ minWidth: 250, boxShadow: 3, margin: 1 }}>
            <CardContent>
                {/* Fila superior: Ícono + cantidad */}
                <Grid container alignItems="center" spacing={1}>
                    <Grid item xs={4}>
                        <Icon sx={{ fontSize: 50, color: '#1b8e34' }} />
                    </Grid>
                    <Grid item xs={8} textAlign="right">
                        <Typography variant="h4" color="text.primary">{count}</Typography>
                        <Typography variant="body2" color="text.secondary">{label}</Typography>
                    </Grid>
                </Grid>

                {/* Fila inferior: botón "Ver detalles..." */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                    <Button 
                        variant="text" 
                        size="small" 
                        onClick={handleVerDetalles}
                        sx={{ color: '#1b8e34', textTransform: 'none' }}
                    >
                        Ver detalles...
                    </Button>
                    <ArrowForwardIcon sx={{ color: '#1b8e34' }} />
                </Box>
            </CardContent>
        </Card>
    )
}
