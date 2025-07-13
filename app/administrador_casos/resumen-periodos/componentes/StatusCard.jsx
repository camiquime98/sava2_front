'use client'

import PropTypes from 'prop-types'
import { Card, CardContent, Typography, Button, Box, Grid } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'

// Traductor de estadoId a nombre legible
const getEstadoNombre = (id) => ({
    0: 'NUEVO',
    1: 'EN_PROCESO',
    5: 'ESCALADO',
    6: 'ESCALADO',
    7: 'PENDIENTE_DE_USUARIO',
    8: 'EXPIRADO',
    9: 'ANULADO',
    100: 'CERRADO',
    101: 'SOLUCIONADO',
    102: 'ESCALADO',
}[id] ?? `Estado ${id}`)

export default function StatusCard({ icon: Icon, count, label, eca_ids, startDate, endDate, onClick, active, detalles }) {
    const handleVerDetalles = () => {
        onClick(eca_ids)
    }

    return (
        <Card 
            sx={{ 
                minWidth: 150, 
                minHeight: 180, 
                boxShadow: active ? 6 : 3,
                margin: 1, 
                display: 'flex', 
                flexDirection: 'column',
                border: active ? '2px solid #1b8e34' : 'none', 
                cursor: 'pointer',
                transition: 'all 0.3s ease'
            }}
            onClick={handleVerDetalles}
        >
            <CardContent sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Grid container alignItems="center" spacing={1}>
                    <Grid item xs={4}>
                        <Icon sx={{ fontSize: 50, color: '#1b8e34' }} />
                    </Grid>
                    <Grid item xs={8} textAlign="right">
                        <Typography variant="h4" color="text.primary">{count}</Typography>
                        <Typography variant="body2" color="text.secondary">{label}</Typography>

                        {/* Subtotales */}
                        {detalles && Object.keys(detalles).length > 1 && (
                            <Box mt={1}>
                                <Typography variant="caption" color="text.secondary">
                                    {Object.values(detalles).join(' | ')}
                                </Typography>
                            </Box>
                        )}
                    </Grid>
                </Grid>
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

StatusCard.propTypes = {
    icon: PropTypes.elementType.isRequired,
    count: PropTypes.number.isRequired,
    label: PropTypes.string.isRequired,
    eca_ids: PropTypes.arrayOf(PropTypes.number).isRequired,
    startDate: PropTypes.instanceOf(Date),
    endDate: PropTypes.instanceOf(Date),
    onClick: PropTypes.func.isRequired,
    active: PropTypes.bool,
    detalles: PropTypes.object
}
